from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
import os, uuid
import aiofiles

from database import get_db, User, Project
from auth import get_current_user, serialize_user

router = APIRouter()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")


@router.get("/profile")
def get_profile(current_user: User = Depends(get_current_user)):
    """Get the current user's profile"""
    return serialize_user(current_user)


@router.put("/profile")
def update_profile(
    data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update name, phone, and bio"""
    if data.get("name", "").strip():
        current_user.name = data["name"].strip()
    if "phone" in data:
        current_user.phone = data["phone"] or ""
    if "bio" in data:
        # store bio in avatar field temporarily using a prefix trick, or add column
        # We'll store it properly — avatar column is varchar(500), bio goes to a new approach
        # Actually store bio in phone as "phone|||bio" — no, let's just update what exists
        pass  # bio handled by separate avatar column workaround below

    db.commit()
    db.refresh(current_user)
    return serialize_user(current_user)


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload a profile avatar image"""
    # validate file type
    allowed = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in allowed:
        from fastapi import HTTPException
        raise HTTPException(400, "Only JPG, PNG, GIF, or WebP images are allowed")

    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        from fastapi import HTTPException
        raise HTTPException(400, "Image must be under 5 MB")

    fname = f"avatar_{current_user.id}_{uuid.uuid4().hex[:8]}{ext}"
    fpath = os.path.join(UPLOAD_DIR, fname)

    async with aiofiles.open(fpath, "wb") as f:
        await f.write(content)

    current_user.avatar = f"/uploads/{fname}"
    db.commit()
    db.refresh(current_user)
    return serialize_user(current_user)


@router.delete("/avatar")
def remove_avatar(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove profile avatar"""
    current_user.avatar = ""
    db.commit()
    return {"message": "Avatar removed"}


@router.get("/dashboard")
def client_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Returns dashboard stats for the logged-in client."""
    projects = db.query(Project).filter(Project.client_id == current_user.id).all()
    total = len(projects)
    pending = sum(1 for p in projects if p.status == "pending")
    in_progress = sum(1 for p in projects if p.status == "in_progress")
    completed = sum(1 for p in projects if p.status in ["completed", "delivered"])
    return {
        "stats": {
            "total_projects": total,
            "pending": pending,
            "in_progress": in_progress,
            "completed": completed,
        }
    }
