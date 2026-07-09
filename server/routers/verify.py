"""
verify.py — AI Project Verification Router
──────────────────────────────────────────
Client uploads the delivered ZIP file.
Server extracts key files, builds a summary, sends to Groq,
and returns a structured match report against the original project brief.
"""

from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends, Request
from sqlalchemy.orm import Session
import zipfile, io, os, json, re

from groq import Groq
from database import get_db, Project
from auth import get_current_user
from limiter import limiter

router = APIRouter()

# Files we actually read (others are skipped to stay inside token limits)
READABLE_EXTS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".html", ".css",
    ".json", ".md", ".txt", ".yaml", ".yml", ".env.example",
    ".sql", ".sh", ".toml", ".cfg", ".ini",
}
# Never read these even if they match above
SKIP_NAMES = {
    "package-lock.json", "yarn.lock", "poetry.lock",
    "Pipfile.lock", ".DS_Store",
}
# Priority files that give the most signal — always include if present
PRIORITY_FILES = {
    "package.json", "requirements.txt", "readme.md", "readme",
    "main.py", "app.py", "index.js", "index.ts", "app.js",
    "docker-compose.yml", "dockerfile", "schema.sql",
}

MAX_FILE_BYTES   = 3_000   # max chars read per file
MAX_TOTAL_CHARS  = 18_000  # total context cap before sending to Groq
MAX_ZIP_MB       = 50      # reject zips larger than this


def _extract_zip_summary(zip_bytes: bytes) -> tuple[list[str], str]:
    """
    Extract a text summary from zip bytes.
    Returns (file_list, content_summary).
    """
    file_list   = []
    content_buf = []
    total_chars = 0

    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
        # Sort: priority files first, then everything else
        names = zf.namelist()
        def sort_key(n):
            base = os.path.basename(n).lower()
            return (0 if base in PRIORITY_FILES else 1, n)
        names.sort(key=sort_key)

        for name in names:
            info = zf.getinfo(name)
            if info.is_dir():
                continue

            base = os.path.basename(name).lower()
            ext  = os.path.splitext(name)[1].lower()

            file_list.append(name)

            if base in SKIP_NAMES:
                continue
            if ext not in READABLE_EXTS:
                continue
            if total_chars >= MAX_TOTAL_CHARS:
                continue

            try:
                raw = zf.read(name).decode("utf-8", errors="replace")
            except Exception:
                continue

            snippet = raw[:MAX_FILE_BYTES]
            if len(raw) > MAX_FILE_BYTES:
                snippet += "\n... [truncated]"

            entry = f"\n### {name}\n```\n{snippet}\n```"
            content_buf.append(entry)
            total_chars += len(entry)

    return file_list, "\n".join(content_buf)


def _build_prompt(project, file_list: list[str], content: str) -> tuple[str, str]:
    """Build the system + user prompt for Groq."""
    system = """You are an expert software project auditor.
A client submitted a project request and received a ZIP file from the developer.
Your job is to verify whether the delivered code matches the original project brief.

Respond ONLY with a valid JSON object in this exact format:
{
  "overall_score": 85,
  "verdict": "Good Match",
  "summary": "One paragraph overall assessment",
  "checks": [
    {
      "label": "Tech Stack",
      "status": "pass",
      "detail": "Found React and FastAPI as requested"
    },
    {
      "label": "Core Features",
      "status": "pass",
      "detail": "Authentication, dashboard, and API routes detected"
    },
    {
      "label": "Code Quality",
      "status": "warn",
      "detail": "Some placeholder comments found but overall looks functional"
    },
    {
      "label": "Project Structure",
      "status": "pass",
      "detail": "Proper folder structure for a full-stack app"
    },
    {
      "label": "Requirements Match",
      "status": "fail",
      "detail": "Payment integration mentioned in brief but not found in code"
    }
  ],
  "missing": ["list of things in the brief not found in code"],
  "extra": ["list of bonus things found not in brief"],
  "recommendation": "One sentence advice to the client"
}

Status values: "pass" | "warn" | "fail"
Verdict values: "Excellent Match" | "Good Match" | "Partial Match" | "Poor Match"
overall_score: integer 0-100
Return ONLY the JSON. No markdown, no explanation."""

    file_tree = "\n".join(file_list[:80])  # cap at 80 files for display

    user = f"""=== ORIGINAL PROJECT BRIEF ===
Title: {project.title}
Category: {project.category}
Description: {project.description}
Requirements: {project.requirements or 'Not specified'}
Tech Stack Requested: {', '.join(json.loads(project.tech_stack or '[]') or ['Not specified'])}
Budget: ₹{project.budget_min:,.0f} – ₹{project.budget_max:,.0f}

=== DELIVERED ZIP — FILE LIST ===
{file_tree}

=== KEY FILE CONTENTS ===
{content}

Verify the delivery against the brief and return the JSON report."""

    return system, user


@router.post("/verify-project/{project_id}")
@limiter.limit("3/minute")
async def verify_project(
    request: Request,
    project_id: int,
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Client uploads their delivered ZIP. AI verifies it against the original brief.
    Rate limited to 3/minute to protect Groq quota.
    """
    # 1. Load project and verify ownership
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(404, "Project not found")
    if current_user.role != "admin" and project.client_id != current_user.id:
        raise HTTPException(403, "Access denied")

    # 2. Validate file
    if not file.filename.lower().endswith(".zip"):
        raise HTTPException(400, "Please upload a ZIP file")

    zip_bytes = await file.read()
    mb = len(zip_bytes) / (1024 * 1024)
    if mb > MAX_ZIP_MB:
        raise HTTPException(400, f"ZIP is too large ({mb:.1f} MB). Maximum allowed is {MAX_ZIP_MB} MB.")

    # 3. Extract summary
    try:
        file_list, content = _extract_zip_summary(zip_bytes)
    except zipfile.BadZipFile:
        raise HTTPException(400, "Invalid or corrupted ZIP file")
    except Exception as e:
        raise HTTPException(500, f"Failed to read ZIP: {str(e)}")

    if not file_list:
        raise HTTPException(400, "The ZIP file appears to be empty")

    # 4. Call Groq
    groq_key = os.getenv("GROQ_API_KEY", "")
    if not groq_key or groq_key == "your_groq_api_key_here":
        raise HTTPException(503, "GROQ_API_KEY not configured on the server")

    system_prompt, user_prompt = _build_prompt(project, file_list, content)

    try:
        client = Groq(api_key=groq_key)
        resp = client.chat.completions.create(
            model="llama3-70b-8192",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": user_prompt},
            ],
            max_tokens=1200,
            temperature=0.2,   # low temp = more consistent structured output
        )
        raw = resp.choices[0].message.content.strip()
    except Exception as e:
        raise HTTPException(500, f"AI verification failed: {str(e)}")

    # 5. Parse JSON from response
    try:
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if not match:
            raise ValueError("No JSON found")
        result = json.loads(match.group())
    except Exception:
        # Return raw as fallback so client isn't left with nothing
        return {
            "overall_score": 0,
            "verdict": "Parse Error",
            "summary": raw,
            "checks": [],
            "missing": [],
            "extra": [],
            "recommendation": "Could not parse AI response. Try again.",
        }

    return result
