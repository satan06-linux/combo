"""
payments.py — Nexafian Tech UPI Payment Router
────────────────────────────────────────────────────────────────────────────────
Manual UPI payment flow (same as NexaAI):
  1. Client scans QR code shown on ProjectDetailPage and pays via any UPI app
  2. Client notifies admin via project chat
  3. Admin confirms payment via /confirm-advance or /confirm-final on projects router
  4. System auto-updates project status and sends email notification

No Razorpay or Stripe — payments go directly to your UPI ID.
────────────────────────────────────────────────────────────────────────────────
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import os

from database import get_db
from auth import get_current_user

router = APIRouter()


@router.get("/upi-details")
def get_upi_details(current_user=Depends(get_current_user)):
    """
    Returns the UPI payment details for the frontend to display.
    The QR code is generated client-side using the UPI deep link.
    """
    return {
        "upi_id":   os.getenv("UPI_ID",   "nexafian@upi"),
        "upi_name": os.getenv("UPI_NAME", "Nexafian Tech"),
        "instructions": (
            "Scan the QR code with any UPI app (GPay, PhonePe, Paytm, BHIM). "
            "After payment, send a message in the project chat with your transaction ID. "
            "We will confirm within a few hours."
        ),
    }
