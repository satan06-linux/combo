from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
import datetime
import os

from database import get_db, User, Project, Notification, Setting
from auth import get_admin_user, serialize_user, serialize_project
from pydantic import BaseModel
import json

router = APIRouter()

# UPI payment details - shown to clients when project is accepted
UPI_ID = os.getenv("UPI_ID", "nexafian@upi")
UPI_NAME = os.getenv("UPI_NAME", "Nexafian Tech")


# ─── Dashboard ────────────────────────────────────────────────────────────────

@router.get("/dashboard")
def admin_dashboard(
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Admin dashboard stats - project counts, revenue, overdue payments etc."""
    now = datetime.datetime.utcnow()

    total_projects = db.query(Project).count()
    pending = db.query(Project).filter(Project.status == "pending").count()
    in_progress = db.query(Project).filter(Project.status == "in_progress").count()
    completed = db.query(Project).filter(Project.status.in_(["completed", "delivered"])).count()
    accepted = db.query(Project).filter(Project.status == "accepted").count()
    cancelled = db.query(Project).filter(Project.status == "cancelled").count()
    total_users = db.query(User).filter(User.role == "client").count()

    # projects where advance deadline passed and client hasn't paid
    overdue_advance = db.query(Project).filter(
        Project.status == "accepted",
        Project.advance_paid == False,
        Project.advance_deadline != None,
        Project.advance_deadline < now,
    ).count()

    # projects waiting for advance (accepted, not paid, deadline not yet passed)
    awaiting_advance = db.query(Project).filter(
        Project.status == "accepted",
        Project.advance_paid == False,
        Project.advance_deadline != None,
        Project.advance_deadline >= now,
    ).count()

    # total revenue from fully completed + paid projects
    revenue_row = db.query(func.sum(Project.total_amount)).filter(
        Project.status == "completed",
        Project.final_paid == True,
    ).scalar()
    total_revenue = float(revenue_row or 0)

    recent_projects = db.query(Project).order_by(Project.created_at.desc()).limit(10).all()

    return {
        "stats": {
            "total_projects": total_projects,
            "pending": pending,
            "in_progress": in_progress,
            "completed": completed,
            "accepted": accepted,
            "total_users": total_users,
            "cancelled": cancelled,
            "overdue_advance": overdue_advance,
            "awaiting_advance": awaiting_advance,
            "total_revenue": total_revenue,
        },
        "recent_projects": [serialize_project(p) for p in recent_projects],
    }


# ─── Projects ─────────────────────────────────────────────────────────────────

@router.get("/projects")
def get_all_projects(
    status: Optional[str] = None,
    overdue: Optional[bool] = None,
    page: int = 1,
    limit: int = 20,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """List all projects with optional status filter and pagination"""
    now = datetime.datetime.utcnow()
    q = db.query(Project)

    if status:
        q = q.filter(Project.status == status)

    if overdue:
        q = q.filter(
            Project.status == "accepted",
            Project.advance_paid == False,
            Project.advance_deadline != None,
            Project.advance_deadline < now,
        )

    total = q.count()
    projects = q.order_by(Project.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    return {
        "projects": [serialize_project(p) for p in projects],
        "total": total,
        "page": page,
    }


@router.get("/projects/{project_id}")
def get_project_detail(
    project_id: int,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Get full detail of a single project (admin view)"""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")
    return serialize_project(p)


# ─── Users ────────────────────────────────────────────────────────────────────

@router.get("/users")
def get_all_users(
    page: int = 1,
    limit: int = 20,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """List all client accounts with project count per user"""
    q = db.query(User).filter(User.role == "client")
    total = q.count()
    users = q.order_by(User.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    result = []
    for u in users:
        user_dict = serialize_user(u)
        # attach project count for the users table
        user_dict["project_count"] = db.query(Project).filter(Project.client_id == u.id).count()
        result.append(user_dict)

    return {"users": result, "total": total}


@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Enable or disable a user account"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")

    user.is_active = not user.is_active
    db.commit()

    action = "activated" if user.is_active else "deactivated"
    return {"message": f"User {action}", "is_active": user.is_active}


# ─── Notifications ────────────────────────────────────────────────────────────

class NotifRequest(BaseModel):
    user_id: str
    title: str
    message: str
    type: Optional[str] = "info"

@router.post("/send-notification")
def send_notification(
    data: NotifRequest,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Send a custom notification to a specific user"""
    notif = Notification(
        user_id=data.user_id,
        title=data.title,
        message=data.message,
        type=data.type
    )
    db.add(notif)
    db.commit()
    return {"message": "Notification sent"}


# ─── Admin Account Management ─────────────────────────────────────────────────

class CreateAdminRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = ""

@router.post("/create-admin")
def create_admin(
    data: CreateAdminRequest,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Create a new admin account"""
    from auth import get_password_hash

    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(400, "Email already in use")

    new_admin = User(
        name=data.name,
        email=data.email,
        password=get_password_hash(data.password),
        phone=data.phone or "",
        role="admin",
        is_active=True,
    )
    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)

    return {
        "message": f"Admin '{data.name}' created successfully",
        "admin": serialize_user(new_admin)
    }


@router.get("/admins")
def list_admins(
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """List all admin accounts"""
    admins = db.query(User).filter(User.role == "admin").order_by(User.created_at.asc()).all()
    return [serialize_user(a) for a in admins]


@router.put("/admins/{admin_id}/reset-password")
def reset_admin_password(
    admin_id: int,
    data: dict,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Reset an admin's password"""
    from auth import get_password_hash

    target = db.query(User).filter(User.id == admin_id, User.role == "admin").first()
    if not target:
        raise HTTPException(404, "Admin not found")

    new_pw = data.get("password", "")
    if len(new_pw) < 8:
        raise HTTPException(400, "Password must be at least 8 characters")

    target.password = get_password_hash(new_pw)
    db.commit()
    return {"message": "Password updated successfully"}


# ─── Payment Management ───────────────────────────────────────────────────────

class PaymentMark(BaseModel):
    advance_paid: Optional[bool] = None
    final_paid: Optional[bool] = None
    total_amount: Optional[float] = None
    advance_amount: Optional[float] = None
    final_amount: Optional[float] = None
    payment_notes: Optional[str] = None

@router.put("/projects/{project_id}/payment")
def mark_payment(
    project_id: int,
    data: PaymentMark,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """
    Manually mark payment status for a project.
    Admin does this after confirming UPI payment received.
    """
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(404, "Project not found")

    for field, val in data.dict(exclude_none=True).items():
        setattr(p, field, val)

    # auto-update project status based on payment
    if data.advance_paid and p.status == "accepted":
        p.status = "in_progress"
    if data.final_paid and p.status == "delivered":
        p.status = "completed"

    p.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(p)

    # notify the client
    notif = Notification(
        user_id=str(p.client_id),
        title="Payment Recorded ✅",
        message=f"Payment update received for '{p.title}'.",
        type="success"
    )
    db.add(notif)
    db.commit()

    return serialize_project(p)


# ─── Feature Flags ────────────────────────────────────────────────────────────

class FeatureFlagsUpdate(BaseModel):
    features: dict

@router.put("/features")
def update_features(
    data: FeatureFlagsUpdate,
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Update system feature flags (Super Admin only)"""
    if admin.email != "admin@nexafian.tech":
        raise HTTPException(status_code=403, detail="Super Admin access required")
    
    # Save the feature flags JSON block
    setting = db.query(Setting).filter(Setting.key == "feature_flags").first()
    if not setting:
        setting = Setting(key="feature_flags", value=json.dumps(data.features))
        db.add(setting)
    else:
        setting.value = json.dumps(data.features)
    
    db.commit()

    # Instantly update/synchronize the in-memory cache in ai_tools
    try:
        from routers.ai_tools import FEATURE_CACHE
        import time
        FEATURE_CACHE["data"] = data.features
        FEATURE_CACHE["last_fetched"] = time.time()
        print("[OK] In-memory feature cache refreshed dynamically")
    except Exception as e:
        print(f"[Warning] Failed to update feature flags cache: {e}")
    
    return {"message": "Feature flags updated successfully", "features": data.features}

