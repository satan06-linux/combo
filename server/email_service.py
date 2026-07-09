import os
import smtplib
import datetime
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()

# SMTP Configuration
SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_EMAIL", os.getenv("SMTP_USER", ""))   # supports both key names
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USER or "noreply@nexafian.tech")

# Sandbox fallback path
EMAILS_DIR = os.path.join(os.getenv("UPLOAD_DIR", "uploads"), "emails")
os.makedirs(EMAILS_DIR, exist_ok=True)

def send_html_email(to_email: str, subject: str, html_content: str, text_content: str = ""):
    """
    Sends an email using configured SMTP parameters. 
    If SMTP credentials are not configured, it writes the email to server/uploads/emails/
    as a beautifully formatted local sandbox fallback.
    """
    print(f"[Info] Preparing email to: {to_email} | Subject: {subject}")
    
    # Check if SMTP is configured
    if SMTP_HOST and SMTP_USER and SMTP_PASSWORD:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = SMTP_FROM
            msg["To"] = to_email

            if text_content:
                msg.attach(MIMEText(text_content, "plain"))
            msg.attach(MIMEText(html_content, "html"))

            with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
                server.starttls()
                server.login(SMTP_USER, SMTP_PASSWORD)
                server.sendmail(SMTP_FROM, to_email, msg.as_string())
            print(f"[OK] Email sent successfully via SMTP to {to_email}")
            return True
        except Exception as e:
            print(f"[Warning] Failed to send email via SMTP: {e}. Falling back to sandbox.")
            
    # Sandbox fallback - write to HTML file
    try:
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        safe_subject = "".join([c if c.isalnum() else "_" for c in subject])
        filename = f"{timestamp}_{to_email}_{safe_subject}.html"
        filepath = os.path.join(EMAILS_DIR, filename)
        
        sandbox_wrapper = f"""
        <!-- EMAIL SANDBOX HEADER -->
        <div style="background: #111827; color: #9ca3af; padding: 12px 20px; font-family: sans-serif; font-size: 13px; border-bottom: 3px solid #6366f1;">
            <strong>[SANDBOX EMAIL SIMULATOR]</strong><br/>
            <strong>To:</strong> {to_email}<br/>
            <strong>Subject:</strong> {subject}<br/>
            <strong>Timestamp:</strong> {datetime.datetime.now().isoformat()}<br/>
            <span style="color: #6366f1;">(This file was generated because SMTP is not configured in .env)</span>
        </div>
        <hr style="margin:0; border:none; height:1px; background:#1f2937;" />
        {html_content}
        """
        
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(sandbox_wrapper)
        print(f"[OK] Email generated in local sandbox: {filepath}")
        return True
    except Exception as e:
        print(f"[Warning] Failed to write sandbox email: {e}")
        return False

def get_base_template(content_html: str, call_to_action_url: str = "", call_to_action_text: str = "") -> str:
    """Returns a premium, modern dark themed HTML template matching Nexafian Tech visual brand."""
    cta_btn = ""
    if call_to_action_url and call_to_action_text:
        cta_btn = f"""
        <div style="text-align: center; margin: 30px 0;">
            <a href="{call_to_action_url}" target="_blank" style="background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #ffffff; text-decoration: none; padding: 12px 30px; font-weight: bold; border-radius: 10px; display: inline-block; box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);">
                {call_to_action_text}
            </a>
        </div>
        """
        
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Nexafian Tech</title>
    </head>
    <body style="background-color: #060818; margin: 0; padding: 40px 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #f1f5f9; -webkit-font-smoothing: antialiased;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" width="600" style="background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255,255,255,0.06); border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            <!-- Header Logo -->
            <tr>
                <td style="padding: 30px; text-align: center; background: rgba(99, 102, 241, 0.05); border-bottom: 1px solid rgba(255,255,255,0.05);">
                    <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; background: linear-gradient(135deg, #a5b4fc, #818cf8); -webkit-background-clip: text; color: #818cf8;">
                        Nexafian Tech
                    </h1>
                    <p style="margin: 5px 0 0 0; font-size: 12px; color: #64748b; letter-spacing: 0.05em; text-transform: uppercase;">
                        Professional Project Marketplace
                    </p>
                </td>
            </tr>
            <!-- Content -->
            <tr>
                <td style="padding: 40px 30px;">
                    {content_html}
                    {cta_btn}
                </td>
            </tr>
            <!-- Footer -->
            <tr>
                <td style="padding: 20px 30px; background: rgba(0,0,0,0.2); border-top: 1px solid rgba(255,255,255,0.04); text-align: center; font-size: 11px; color: #475569;">
                    <p style="margin: 0 0 5px 0;">Nexafian Tech &copy; {datetime.datetime.now().year} · IITs, BITS, DTU & VIT Student Choice</p>
                    <p style="margin: 0;">This email is auto-generated, please do not reply directly.</p>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """

def send_project_status_email(project, to_email: str, recipient_name: str, subject: str, title: str, description: str, action_url: str = "", action_text: str = ""):
    """Send an automated status update email for a project"""
    html_body = f"""
    <h2 style="color: #f8fafc; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 15px;">{title}</h2>
    <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 25px;">
        Hello {recipient_name},
    </p>
    <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6; margin-bottom: 25px;">
        {description}
    </p>
    
    <!-- Project Details Box -->
    <div style="background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 20px; margin-bottom: 25px;">
        <table width="100%" cellpadding="4" cellspacing="0" style="font-size: 13px; color: #94a3b8;">
            <tr>
                <td width="30%" style="font-weight: bold; color: #64748b;">Project Title:</td>
                <td style="color: #e2e8f0;">{project.title}</td>
            </tr>
            <tr>
                <td style="font-weight: bold; color: #64748b;">Category:</td>
                <td style="color: #e2e8f0;">{project.category}</td>
            </tr>
            <tr>
                <td style="font-weight: bold; color: #64748b;">Current Status:</td>
                <td style="color: #818cf8; font-weight: bold; text-transform: uppercase;">{project.status.replace("_", " ")}</td>
            </tr>
            {f'<tr><td style="font-weight: bold; color: #64748b;">Total Budget:</td><td style="color: #f59e0b; font-weight: bold;">INR {project.total_amount:,.2f}</td></tr>' if getattr(project, 'total_amount', None) else ''}
        </table>
    </div>
    """
    
    html_content = get_base_template(html_body, action_url, action_text)
    text_content = f"{title}\n\nHello {recipient_name},\n\n{description}\n\nProject: {project.title}\nStatus: {project.status.upper()}"
    
    return send_html_email(to_email, subject, html_content, text_content)
