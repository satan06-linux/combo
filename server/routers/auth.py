from fastapi import APIRouter, HTTPException, Depends, Request
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import Optional
from limiter import limiter

from database import get_db, User
from auth import (
    verify_password,
    get_password_hash,
    create_access_token,
    serialize_user,
    get_current_user,
)
from pydantic import BaseModel, EmailStr

router = APIRouter()


# ─── Request Models ───────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = ""

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UpdateProfile(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

class InquiryRequest(BaseModel):
    name: str
    email: str
    phone: Optional[str] = ""
    project_type: Optional[str] = ""
    budget: Optional[str] = ""
    message: str


# ─── Routes ───────────────────────────────────────────────────────────────────

@router.post("/register")
@limiter.limit("10/minute")
def register(request: Request, data: RegisterRequest, db: Session = Depends(get_db)):
    # check if email is already taken
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = get_password_hash(data.password)
    user = User(
        name=data.name,
        email=data.email,
        password=hashed,
        phone=data.phone or "",
        role="client",
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # log them in immediately after registering
    token = create_access_token(
        {"sub": str(user.id), "role": "client"},
        timedelta(minutes=1440)
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": serialize_user(user)
    }


@router.post("/login")
@limiter.limit("10/minute")
def login(request: Request, data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    # same error message for both wrong email and wrong password (security)
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account deactivated. Contact support.")

    token = create_access_token(
        {"sub": str(user.id), "role": user.role},
        timedelta(minutes=1440)
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": serialize_user(user)
    }


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """Returns the currently authenticated user's info"""
    return serialize_user(current_user)


@router.put("/profile")
def update_profile(
    data: UpdateProfile,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update name and/or phone number"""
    if data.name:
        current_user.name = data.name
    if data.phone is not None:
        current_user.phone = data.phone

    db.commit()
    db.refresh(current_user)
    return serialize_user(current_user)


@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Change password after verifying current password"""
    if not verify_password(data.current_password, current_user.password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if len(data.new_password) < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters")
    current_user.password = get_password_hash(data.new_password)
    db.commit()
    return {"message": "Password changed successfully"}


@router.post("/inquiry")
@limiter.limit("5/minute")
def submit_inquiry(request: Request, data: InquiryRequest, db: Session = Depends(get_db)):
    """
    Anonymous pre-sales inquiry — no auth required.
    Sends an email notification to admin and returns success.
    """
    import os
    from email_service import send_html_email, get_base_template

    admin_email = os.getenv("ADMIN1_EMAIL", "admin@nexafian.tech")
    subject = f"New Enquiry — {data.project_type or 'General'} — {data.name}"

    html_body = f"""
    <h2 style="color:#f8fafc;font-size:20px;font-weight:700;margin:0 0 16px;">New Pre-Sales Enquiry</h2>
    <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;margin-bottom:20px;">
      <table width="100%" cellpadding="5" cellspacing="0" style="font-size:13px;color:#94a3b8;">
        <tr><td width="30%" style="color:#64748b;font-weight:600;">Name:</td><td style="color:#e2e8f0;">{data.name}</td></tr>
        <tr><td style="color:#64748b;font-weight:600;">Email:</td><td style="color:#e2e8f0;">{data.email}</td></tr>
        <tr><td style="color:#64748b;font-weight:600;">Phone:</td><td style="color:#e2e8f0;">{data.phone or '—'}</td></tr>
        <tr><td style="color:#64748b;font-weight:600;">Project Type:</td><td style="color:#e2e8f0;">{data.project_type or '—'}</td></tr>
        <tr><td style="color:#64748b;font-weight:600;">Budget:</td><td style="color:#f59e0b;font-weight:600;">{data.budget or '—'}</td></tr>
      </table>
    </div>
    <div style="background:rgba(99,102,241,0.05);border:1px solid rgba(99,102,241,0.15);border-radius:12px;padding:16px;">
      <p style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 8px;">Message</p>
      <p style="color:#cbd5e1;font-size:14px;line-height:1.7;margin:0;">{data.message}</p>
    </div>
    """

    try:
        send_html_email(
            to_email=admin_email,
            subject=subject,
            html_content=get_base_template(html_body),
            text_content=f"New Enquiry from {data.name} ({data.email})\n\n{data.message}",
        )
    except Exception as e:
        print(f"[Warning] Inquiry email failed: {e}")

    return {"message": "Enquiry received. We'll reply within 24 hours."}
