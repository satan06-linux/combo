from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from typing import List, Optional
from sqlalchemy.orm import Session
from pydantic import BaseModel
import datetime
import os
import uuid
import aiofiles

from database import get_db, Project, Notification, from_list
from auth import get_current_user, get_admin_user, serialize_project
from email_service import send_project_status_email

router = APIRouter()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")

# UPI payment details for client notifications
UPI_ID = os.getenv("UPI_ID", "nexafian@upi")
UPI_NAME = os.getenv("UPI_NAME", "Nexafian Tech")


# ─── Client: Submit a New Project ─────────────────────────────────────────────

@router.post("/submit")
async def submit_project(
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    budget_min: float = Form(...),
    budget_max: float = Form(...),
    deadline: str = Form(""),
    tech_stack: str = Form(""),
    requirements: str = Form(""),
    files: List[UploadFile] = File(default=[]),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submit a new project. Handles file uploads and notifies admin.
    Files are saved to the uploads directory.
    """
    file_urls = []

    for f in files:
        if not f.filename:
            continue

        # check file size before saving (10MB limit)
        content = await f.read()
        if len(content) > 10 * 1024 * 1024:
            raise HTTPException(400, f"File '{f.filename}' exceeds the 10 MB limit")

        ext = os.path.splitext(f.filename)[1]
        fname = f"{uuid.uuid4()}{ext}"
        fpath = os.path.join(UPLOAD_DIR, fname)

        async with aiofiles.open(fpath, "wb") as out:
            await out.write(content)

        file_urls.append(f"/uploads/{fname}")

    # parse comma-separated tech stack into a list
    tech_list = [t.strip() for t in tech_stack.split(",") if t.strip()]

    project = Project(
        title=title,
        description=description,
        category=category,
        budget_min=budget_min,
        budget_max=budget_max,
        deadline=deadline,
        tech_stack=from_list(tech_list),
        requirements=requirements,
        files=from_list(file_urls),
        status="pending",
        client_id=current_user.id,
        client_name=current_user.name,
        client_email=current_user.email,
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    # let admin know a new project came in
    notif = Notification(
        user_id="admin",
        title="New Project Submitted",
        message=(
            f"'{title}' submitted by {current_user.name} ({current_user.email}). "
            f"Budget: ₹{budget_min:,.0f} – ₹{budget_max:,.0f}"
        ),
        type="info"
    )
    db.add(notif)
    db.commit()

    return {"message": "Project submitted successfully", "project": serialize_project(project)}


# ─── Client: Get My Projects ──────────────────────────────────────────────────

@router.get("/my-projects")
def get_my_projects(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Returns all projects belonging to the logged-in client"""
    projects = db.query(Project).filter(
        Project.client_id == current_user.id
    ).order_by(Project.created_at.desc()).all()

    return [serialize_project(p) for p in projects]


# ─── Get Single Project ───────────────────────────────────────────────────────

@router.get("/{project_id}")
def get_project(
    project_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a single project. Clients can only see their own projects."""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    # clients can only access their own projects
    if current_user.role != "admin" and p.client_id != current_user.id:
        raise HTTPException(403, "Access denied")

    return serialize_project(p)


# ─── Admin: Review Project (Accept / Reject) ──────────────────────────────────

class ReviewRequest(BaseModel):
    action: str                             # "accept" or "reject"
    admin_notes: Optional[str] = ""
    rejection_reason: Optional[str] = ""
    total_amount: Optional[float] = None
    advance_deadline_days: Optional[int] = 3   # how many days client has to pay (2-4)

@router.post("/{project_id}/review")
def review_project(
    project_id: int,
    review: ReviewRequest,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    now = datetime.datetime.utcnow()

    if review.action == "accept":
        if not review.total_amount or review.total_amount <= 0:
            raise HTTPException(400, "Total amount is required when accepting a project")

        # clamp deadline days between 2 and 4
        days = max(2, min(4, review.advance_deadline_days or 3))
        advance_deadline = now + datetime.timedelta(days=days)

        p.status = "accepted"
        p.admin_notes = review.admin_notes or ""
        p.total_amount = review.total_amount
        p.advance_amount = round(review.total_amount * 0.5, 2)
        p.final_amount = round(review.total_amount * 0.5, 2)
        p.advance_deadline = advance_deadline
        p.advance_deadline_days = days
        p.reviewed_by = admin.name
        p.reviewed_at = now

        deadline_str = advance_deadline.strftime("%d %b %Y, %I:%M %p UTC")

        notif = Notification(
            user_id=str(p.client_id),
            title="🎉 Project Accepted!",
            message=(
                f"Great news! '{p.title}' has been accepted.\n\n"
                f"💰 Total Cost: ₹{review.total_amount:,.0f}\n"
                f"📤 Advance (50%): ₹{p.advance_amount:,.0f}\n"
                f"📅 Pay by: {deadline_str}\n\n"
                f"Send ₹{p.advance_amount:,.0f} to UPI: {UPI_ID} ({UPI_NAME})\n"
                f"⚠️ Project will be cancelled if advance is not received within {days} days."
            ),
            type="success"
        )

    elif review.action == "reject":
        p.status = "rejected"
        p.admin_notes = review.admin_notes or ""
        p.rejection_reason = review.rejection_reason or ""
        p.reviewed_by = admin.name
        p.reviewed_at = now

        notif = Notification(
            user_id=str(p.client_id),
            title="Project Not Accepted",
            message=(
                f"'{p.title}' was not accepted. "
                f"Reason: {review.rejection_reason or 'See admin notes.'}"
            ),
            type="error"
        )
    else:
        raise HTTPException(400, "action must be 'accept' or 'reject'")

    p.updated_at = now
    db.add(notif)
    db.commit()
    db.refresh(p)

    # send status email
    try:
        FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
        if review.action == "accept":
            send_project_status_email(
                project=p,
                to_email=p.client_email,
                recipient_name=p.client_name,
                subject=f"🎉 Nexafian Tech — Project Accepted: {p.title}",
                title="Project Proposal Accepted!",
                description=(
                    f"We're pleased to inform you that your project proposal has been accepted! "
                    f"The total cost has been estimated at INR {p.total_amount:,.2f}. "
                    f"Please submit the 50% advance payment of INR {p.advance_amount:,.2f} via UPI "
                    f"within the next {days} days to initiate engineering development."
                ),
                action_url=f"{FRONTEND_URL}/dashboard",
                action_text="View in Dashboard"
            )
        else:
            send_project_status_email(
                project=p,
                to_email=p.client_email,
                recipient_name=p.client_name,
                subject=f"Nexafian Tech — Project Review Update: {p.title}",
                title="Project Proposal Not Accepted",
                description=(
                    f"Thank you for submitting your proposal. Unfortunately, we cannot accept your project "
                    f"at this time. Reason: {review.rejection_reason or 'Please see admin notes.'}"
                ),
                action_url=f"{FRONTEND_URL}/dashboard",
                action_text="Go to Dashboard"
            )
    except Exception as e:
        print(f"[Warning] Failed to send review email: {e}")

    return {"message": f"Project {review.action}ed", "project": serialize_project(p)}


# ─── Admin: Confirm Advance Payment ──────────────────────────────────────────

@router.post("/{project_id}/confirm-advance")
def confirm_advance_payment(
    project_id: int,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Admin confirms they received the advance payment. Starts the project."""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    if p.status not in ("accepted", "awaiting_payment"):
        raise HTTPException(400, "Project is not awaiting advance payment")

    now = datetime.datetime.utcnow()
    p.advance_paid = True
    p.status = "in_progress"
    p.payment_notes = (
        (p.payment_notes or "") +
        f"\nAdvance ₹{p.advance_amount:,.0f} confirmed by {admin.name} on {now.strftime('%d %b %Y')}."
    )
    p.updated_at = now
    db.commit()

    notif = Notification(
        user_id=str(p.client_id),
        title="✅ Advance Payment Confirmed!",
        message=(
            f"We've received your advance payment of ₹{p.advance_amount:,.0f} for '{p.title}'.\n"
            f"Development has started! We'll keep you updated on progress."
        ),
        type="success"
    )
    db.add(notif)
    db.commit()
    db.refresh(p)

    # send advance payment confirmation email
    try:
        FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
        send_project_status_email(
            project=p,
            to_email=p.client_email,
            recipient_name=p.client_name,
            subject=f"✅ Nexafian Tech — Advance Payment Received for {p.title}",
            title="Advance Payment Confirmed!",
            description=(
                f"We have successfully confirmed receipt of your advance payment of INR {p.advance_amount:,.2f}. "
                f"Engineering and development phases have officially commenced. We look forward to building this for you!"
            ),
            action_url=f"{FRONTEND_URL}/dashboard",
            action_text="Track Progress"
        )
    except Exception as e:
        print(f"[Warning] Failed to send advance payment confirmation email: {e}")

    return {"message": "Advance confirmed, project started", "project": serialize_project(p)}


# ─── Admin: Confirm Final Payment ────────────────────────────────────────────

@router.post("/{project_id}/confirm-final")
def confirm_final_payment(
    project_id: int,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Admin confirms final payment received. Marks project as completed."""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    if not p.advance_paid:
        raise HTTPException(400, "Advance payment hasn't been confirmed yet")

    now = datetime.datetime.utcnow()
    p.final_paid = True
    p.status = "completed"
    p.payment_notes = (
        (p.payment_notes or "") +
        f"\nFinal ₹{p.final_amount:,.0f} confirmed by {admin.name} on {now.strftime('%d %b %Y')}."
    )
    p.updated_at = now
    db.commit()

    notif = Notification(
        user_id=str(p.client_id),
        title="🏆 Project Completed!",
        message=(
            f"Final payment of ₹{p.final_amount:,.0f} confirmed for '{p.title}'.\n"
            f"Thank you for working with Nexafian Tech! Hope to work with you again soon."
        ),
        type="success"
    )
    db.add(notif)
    db.commit()
    db.refresh(p)

    # send final payment confirmation email
    try:
        FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
        send_project_status_email(
            project=p,
            to_email=p.client_email,
            recipient_name=p.client_name,
            subject=f"🏆 Nexafian Tech — Project Completed: {p.title}",
            title="Project Completed successfully!",
            description=(
                f"We have confirmed receipt of your final payment of INR {p.final_amount:,.2f}. "
                f"Your project is now officially complete! All files have been unlocked. "
                f"Thank you for choosing Nexafian Tech. We hope to work with you again soon!"
            ),
            action_url=f"{FRONTEND_URL}/dashboard",
            action_text="Download Files"
        )
    except Exception as e:
        print(f"[Warning] Failed to send final payment confirmation email: {e}")

    return {"message": "Final payment confirmed, project completed", "project": serialize_project(p)}


# ─── Admin: Cancel Project ────────────────────────────────────────────────────

@router.post("/{project_id}/cancel")
def cancel_project(
    project_id: int,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Cancel a project - usually because advance wasn't paid in time"""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    now = datetime.datetime.utcnow()
    p.status = "cancelled"
    p.rejection_reason = "Project cancelled: advance payment not received within the deadline."
    p.updated_at = now
    db.commit()

    notif = Notification(
        user_id=str(p.client_id),
        title="Project Cancelled",
        message=(
            f"'{p.title}' has been cancelled because the advance payment was not received "
            f"within {p.advance_deadline_days} days. "
            f"You're welcome to resubmit if you'd like to proceed."
        ),
        type="error"
    )
    db.add(notif)
    db.commit()
    db.refresh(p)

    # send cancellation email
    try:
        FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
        send_project_status_email(
            project=p,
            to_email=p.client_email,
            recipient_name=p.client_name,
            subject=f"Nexafian Tech — Project Cancelled: {p.title}",
            title="Project Proposal Cancelled",
            description=(
                f"Your project proposal has been cancelled because we did not receive the required advance payment "
                f"within the {p.advance_deadline_days} days deadline. You are welcome to submit a new proposal when ready."
            ),
            action_url=f"{FRONTEND_URL}/dashboard",
            action_text="Resubmit Proposal"
        )
    except Exception as e:
        print(f"[Warning] Failed to send cancellation email: {e}")

    return {"message": "Project cancelled", "project": serialize_project(p)}


# ─── Admin: Update Project Status / Progress ─────────────────────────────────

class StatusUpdate(BaseModel):
    status: Optional[str] = None
    progress_percentage: Optional[int] = None
    admin_notes: Optional[str] = None
    estimated_delivery: Optional[str] = None
    payment_notes: Optional[str] = None
    advance_paid: Optional[bool] = None
    final_paid: Optional[bool] = None
    total_amount: Optional[float] = None
    advance_amount: Optional[float] = None
    final_amount: Optional[float] = None

@router.put("/{project_id}/status")
def update_status(
    project_id: int,
    update: StatusUpdate,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Update project status, progress, notes, or payment info"""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    for field, val in update.dict(exclude_none=True).items():
        setattr(p, field, val)

    p.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(p)

    # send a notification if status changed
    if update.status:
        status_messages = {
            "in_progress": f"Development has started on '{p.title}'! We'll keep you updated.",
            "delivered": f"'{p.title}' has been delivered! Please review and confirm.",
            "completed": f"'{p.title}' is fully completed. Thank you for choosing Nexafian Tech!",
            "cancelled": f"'{p.title}' has been cancelled.",
        }
        msg = status_messages.get(
            update.status,
            f"'{p.title}' status updated to: {update.status}"
        )
        notif = Notification(
            user_id=str(p.client_id),
            title="Project Update",
            message=msg,
            type="info"
        )
        db.add(notif)
        db.commit()

        # send status update email
        try:
            FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
            send_project_status_email(
                project=p,
                to_email=p.client_email,
                recipient_name=p.client_name,
                subject=f"Nexafian Tech — Project Update: {p.title}",
                title="Project Progress Update",
                description=msg,
                action_url=f"{FRONTEND_URL}/dashboard",
                action_text="View Project"
            )
        except Exception as e:
            print(f"[Warning] Failed to send status update email: {e}")

    return serialize_project(p)


# ─── Admin: Upload Completed Project File ────────────────────────────────────

@router.post("/{project_id}/upload-completed")
async def upload_completed(
    project_id: int,
    file: UploadFile = File(...),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Upload the completed project file and mark project as delivered"""
    ext = os.path.splitext(file.filename)[1]
    fname = f"completed_{uuid.uuid4()}{ext}"
    fpath = os.path.join(UPLOAD_DIR, fname)

    async with aiofiles.open(fpath, "wb") as out:
        await out.write(await file.read())

    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    p.completed_file_url = f"/uploads/{fname}"
    p.status = "delivered"
    p.updated_at = datetime.datetime.utcnow()
    db.commit()

    notif = Notification(
        user_id=str(p.client_id),
        title="🎉 Project Delivered!",
        message=(
            f"'{p.title}' has been delivered! Download your files from the project page.\n\n"
            f"💰 Final payment due: ₹{p.final_amount:,.0f}\n"
            f"Send to UPI: {UPI_ID} ({UPI_NAME})\n"
            f"Please make the final payment to complete the project."
        ),
        type="success"
    )
    db.add(notif)
    db.commit()

    # send delivery notification email
    try:
        FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
        send_project_status_email(
            project=p,
            to_email=p.client_email,
            recipient_name=p.client_name,
            subject=f"🎉 Nexafian Tech — Project Delivered: {p.title}",
            title="Your Project is Ready for Review!",
            description=(
                f"We have completed engineering development and successfully uploaded your project files! "
                f"Please review the files on your project page and make the final payment of INR {p.final_amount:,.2f} "
                f"to complete the delivery process."
            ),
            action_url=f"{FRONTEND_URL}/dashboard",
            action_text="Review & Download"
        )
    except Exception as e:
        print(f"[Warning] Failed to send delivery notification email: {e}")

    return {
        "message": "File uploaded, project marked as delivered",
        "file_url": p.completed_file_url
    }
