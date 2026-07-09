"""
AI Tools Router — powered by Groq (llama3-70b-8192)
Handles: Idea Generator, Roadmap Builder, Architecture Generator,
         Documentation Generator, Viva Prep, AI Chat
"""

from fastapi import APIRouter, HTTPException, Request, Depends, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional
import os
import json
import time
from groq import Groq
from limiter import limiter
from sqlalchemy.orm import Session
from database import get_db, Setting

router = APIRouter()

# Simple in-memory cache for feature flags with 60-second TTL
FEATURE_CACHE = {
    "data": None,
    "last_fetched": 0
}
CACHE_TTL = 60

def get_cached_features(db: Session) -> dict:
    now = time.time()
    if FEATURE_CACHE["data"] is not None and (now - FEATURE_CACHE["last_fetched"]) < CACHE_TTL:
        return FEATURE_CACHE["data"]
    
    # Query database and refresh cache
    setting = db.query(Setting).filter(Setting.key == "feature_flags").first()
    flags = {
        "idea_generator": True,
        "roadmap_builder": True,
        "architecture": True,
        "docs_generator": True,
        "viva_prep": True,
        "ai_chat": True
    }
    if setting:
        try:
            flags = json.loads(setting.value)
        except Exception:
            pass
    
    FEATURE_CACHE["data"] = flags
    FEATURE_CACHE["last_fetched"] = now
    return flags

def verify_feature(feature_key: str):
    def dependency(db: Session = Depends(get_db)):
        flags = get_cached_features(db)
        if not flags.get(feature_key, True):
            raise HTTPException(
                status_code=503,
                detail=f"Peak Season Resource Protection is currently active for this tool to conserve capacity."
            )
        return True
    return dependency

@router.get("/features")
def get_features(db: Session = Depends(get_db)):
    return get_cached_features(db)

def get_groq_client():
    key = os.getenv("GROQ_API_KEY", "")
    if not key or key == "your_groq_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="GROQ_API_KEY not configured. Add it to your .env file."
        )
    return Groq(api_key=key)

def groq_chat(system: str, user: str, max_tokens: int = 2048) -> str:
    client = get_groq_client()
    resp = client.chat.completions.create(
        model="llama3-70b-8192",
        messages=[
            {"role": "system", "content": system},
            {"role": "user",   "content": user},
        ],
        max_tokens=max_tokens,
        temperature=0.7,
    )
    return resp.choices[0].message.content.strip()


# ─── Request Models ───────────────────────────────────────────────────────────

class IdeaRequest(BaseModel):
    domain: str           # CSE, ECE, DS, etc.
    difficulty: str       # beginner, intermediate, advanced
    semester: Optional[str] = ""
    interests: Optional[str] = ""

class RoadmapRequest(BaseModel):
    project_title: str
    project_description: Optional[str] = ""
    timeframe: str        # 1week, 2weeks, 1month, 2months

class ArchitectureRequest(BaseModel):
    project_type: str     # web_fullstack, ml_ai, ecommerce, etc.
    project_name: Optional[str] = ""
    description: Optional[str] = ""

class DocsRequest(BaseModel):
    doc_type: str         # abstract, synopsis, readme, ppt, report
    project_title: Optional[str] = ""
    description: Optional[str] = ""
    tech_stack: Optional[str] = ""

class VivaRequest(BaseModel):
    project_title: str
    tech_stack: Optional[str] = ""
    category: Optional[str] = "general"  # general, web, ml, db, security, devops

class ChatRequest(BaseModel):
    message: str
    history: Optional[list] = []   # [{role, content}, ...]
    project_context: Optional[str] = ""


# ─── 1. Project Idea Generator ────────────────────────────────────────────────

@router.post("/ideas")
@limiter.limit("5/minute")
def generate_ideas(request: Request, req: IdeaRequest, active=Depends(verify_feature("idea_generator"))):
    system = (
        "You are an expert academic project advisor for engineering students in India. "
        "Generate exactly 3 unique, practical project ideas. "
        "For each idea respond in this exact JSON format (array of 3 objects):\n"
        '[\n'
        '  {\n'
        '    "title": "Project Title",\n'
        '    "description": "2-3 sentence description of what the project does",\n'
        '    "tech_stack": ["Tech1", "Tech2", "Tech3"],\n'
        '    "use_case": "Real-world use case in one sentence",\n'
        '    "complexity": "Easy|Medium|Hard"\n'
        '  }\n'
        ']\n'
        "Return ONLY the JSON array, no extra text."
    )
    user = (
        f"Domain: {req.domain}\n"
        f"Difficulty: {req.difficulty}\n"
        f"Semester: {req.semester or 'Not specified'}\n"
        f"Interests: {req.interests or 'General'}\n\n"
        "Generate 3 project ideas."
    )
    try:
        raw = groq_chat(system, user, max_tokens=1500)
        # extract JSON from response
        import json, re
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if match:
            ideas = json.loads(match.group())
            return {"ideas": ideas}
        return {"ideas": [], "raw": raw}
    except Exception as e:
        raise HTTPException(500, f"AI generation failed: {str(e)}")


# ─── 2. Roadmap Builder ───────────────────────────────────────────────────────

@router.post("/roadmap")
@limiter.limit("5/minute")
def generate_roadmap(request: Request, req: RoadmapRequest, active=Depends(verify_feature("roadmap_builder"))):
    timeframe_map = {
        "1week": "7 days",
        "2weeks": "14 days",
        "1month": "30 days",
        "2months": "60 days",
    }
    duration = timeframe_map.get(req.timeframe, "14 days")

    system = (
        "You are a senior software project manager. "
        "Create a detailed project roadmap as a JSON array of phases. "
        "Each phase has tasks with explanations. Use this exact format:\n"
        '[\n'
        '  {\n'
        '    "phase": "Phase 1: Setup & Planning",\n'
        '    "duration": "2 days",\n'
        '    "color": "#6366f1",\n'
        '    "tasks": [\n'
        '      {"task": "Task name", "detail": "What to do and why"}\n'
        '    ]\n'
        '  }\n'
        ']\n'
        "Return ONLY the JSON array. Use realistic phase colors: "
        "#6366f1 for planning, #a78bfa for backend, #06d6a0 for frontend, "
        "#f59e0b for testing, #f43f5e for deployment."
    )
    user = (
        f"Project: {req.project_title}\n"
        f"Description: {req.project_description or 'A software project'}\n"
        f"Total Duration: {duration}\n\n"
        "Create a detailed phase-by-phase roadmap with specific tasks."
    )
    try:
        raw = groq_chat(system, user, max_tokens=2000)
        import json, re
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if match:
            roadmap = json.loads(match.group())
            return {"roadmap": roadmap}
        return {"roadmap": [], "raw": raw}
    except Exception as e:
        raise HTTPException(500, f"AI generation failed: {str(e)}")


# ─── 3. Architecture Generator ────────────────────────────────────────────────

@router.post("/architecture")
@limiter.limit("5/minute")
def generate_architecture(request: Request, req: ArchitectureRequest, active=Depends(verify_feature("architecture"))):
    system = (
        "You are a senior software architect. "
        "Generate a complete system architecture as JSON in this exact format:\n"
        '{\n'
        '  "overview": "One paragraph describing the architecture",\n'
        '  "layers": [\n'
        '    {"name": "Layer Name", "color": "#hexcolor", "items": ["item1", "item2"]}\n'
        '  ],\n'
        '  "stack": {\n'
        '    "frontend": ["Tech1"], "backend": ["Tech2"], "database": ["Tech3"], "devops": ["Tech4"]\n'
        '  },\n'
        '  "folder": "project/\\n├── frontend/\\n│   └── src/\\n└── backend/"\n'
        '}\n'
        "Return ONLY the JSON object. Use these layer colors: "
        "#6366f1 frontend, #06d6a0 backend, #a78bfa database, #f59e0b infrastructure."
    )
    user = (
        f"Project Type: {req.project_type}\n"
        f"Project Name: {req.project_name or 'My Project'}\n"
        f"Description: {req.description or 'A software application'}\n\n"
        "Generate the complete architecture."
    )
    try:
        raw = groq_chat(system, user, max_tokens=2000)
        import json, re
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            arch = json.loads(match.group())
            return {"architecture": arch}
        return {"architecture": None, "raw": raw}
    except Exception as e:
        raise HTTPException(500, f"AI generation failed: {str(e)}")


# ─── 4. Documentation Generator ───────────────────────────────────────────────

DOC_PROMPTS = {
    "abstract": (
        "Write a formal academic project abstract (exactly 250 words). "
        "Include: introduction, problem statement, proposed solution, methodology, "
        "technologies used, and expected outcomes. Use formal academic language."
    ),
    "synopsis": (
        "Write a detailed project synopsis (1-2 pages). Include sections: "
        "1. Introduction, 2. Problem Statement, 3. Objectives, "
        "4. Proposed System, 5. Features, 6. Expected Outcomes. "
        "Use formal academic language."
    ),
    "readme": (
        "Write a complete GitHub README.md with: project title, badges, "
        "features list, tech stack, installation steps, environment variables, "
        "folder structure, API endpoints, and license. Use proper markdown."
    ),
    "ppt": (
        "Create detailed PowerPoint slide content (10-12 slides). "
        "For each slide provide: slide number, title, and bullet points. "
        "Include: Title, Agenda, Problem Statement, Objectives, Architecture, "
        "Tech Stack, Features, Demo/Screenshots, Results, Conclusion, References."
    ),
    "report": (
        "Create a complete project report structure with all chapter headings, "
        "sub-headings, and brief descriptions of what each section should contain. "
        "Follow standard engineering college report format."
    ),
}

@router.post("/docs")
@limiter.limit("5/minute")
def generate_docs(request: Request, req: DocsRequest, active=Depends(verify_feature("docs_generator"))):
    prompt_extra = DOC_PROMPTS.get(req.doc_type, "Generate project documentation.")
    system = (
        f"You are an expert technical writer for engineering projects. {prompt_extra} "
        "Be specific, professional, and use the exact project details provided."
    )
    user = (
        f"Project Title: {req.project_title or 'My Project'}\n"
        f"Tech Stack: {req.tech_stack or 'React, Node.js, MongoDB'}\n"
        f"Description: {req.description or 'A software application'}\n\n"
        f"Generate the {req.doc_type}."
    )
    try:
        content = groq_chat(system, user, max_tokens=2500)
        return {"content": content, "doc_type": req.doc_type}
    except Exception as e:
        raise HTTPException(500, f"AI generation failed: {str(e)}")


# ─── 5. Viva Preparation ──────────────────────────────────────────────────────

@router.post("/viva")
@limiter.limit("5/minute")
def generate_viva_questions(request: Request, req: VivaRequest, active=Depends(verify_feature("viva_prep"))):
    system = (
        "You are an experienced engineering professor conducting a viva examination. "
        "Generate exactly 8 viva questions with detailed model answers as JSON:\n"
        '[\n'
        '  {\n'
        '    "q": "Question text?",\n'
        '    "a": "Detailed model answer (3-5 sentences)",\n'
        '    "concept": "Topic/Concept name"\n'
        '  }\n'
        ']\n'
        "Mix basic, intermediate, and advanced questions. "
        "Focus on the specific project and technologies used. "
        "Return ONLY the JSON array."
    )
    user = (
        f"Project Title: {req.project_title}\n"
        f"Tech Stack: {req.tech_stack or 'Not specified'}\n"
        f"Category: {req.category}\n\n"
        "Generate 8 viva questions specific to this project."
    )
    try:
        raw = groq_chat(system, user, max_tokens=2000)
        import json, re
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if match:
            questions = json.loads(match.group())
            return {"questions": questions}
        return {"questions": [], "raw": raw}
    except Exception as e:
        raise HTTPException(500, f"AI generation failed: {str(e)}")


# ─── 6. AI Chat Assistant ─────────────────────────────────────────────────────

@router.post("/chat")
@limiter.limit("5/minute")
def ai_chat(request: Request, req: ChatRequest, active=Depends(verify_feature("ai_chat"))):
    system = (
        "You are an expert software engineering assistant helping students with their projects. "
        "You explain concepts clearly with practical examples and code snippets when relevant. "
        "Keep answers focused, accurate, and helpful. "
        "Format code blocks with proper markdown. "
        "If asked about a specific project, use the project context provided."
    )
    if req.project_context:
        system += f"\n\nProject Context: {req.project_context}"

    # build message history
    messages = [{"role": "system", "content": system}]
    for h in (req.history or [])[-6:]:   # last 6 messages for context
        if h.get("role") in ("user", "assistant") and h.get("content"):
            messages.append({"role": h["role"], "content": h["content"]})
    messages.append({"role": "user", "content": req.message})

    try:
        client = get_groq_client()
        resp = client.chat.completions.create(
            model="llama3-70b-8192",
            messages=messages,
            max_tokens=1500,
            temperature=0.7,
        )
        reply = resp.choices[0].message.content.strip()
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(500, f"AI chat failed: {str(e)}")


# ─── 7. Viva Questions from ZIP ───────────────────────────────────────────────

@router.post("/viva-from-zip")
@limiter.limit("3/minute")
async def viva_from_zip(
    request: Request,
    file: UploadFile = File(...),
    project_title: str = Form(""),
    tech_stack: str = Form(""),
    category: str = Form("general"),
    active=Depends(verify_feature("viva_prep")),
):
    """
    Upload a project ZIP. AI reads key files, auto-detects the tech stack,
    and generates 8 targeted viva questions with model answers.
    """
    import zipfile, io, re as _re

    if not file.filename.lower().endswith(".zip"):
        raise HTTPException(400, "Please upload a .zip file")

    zip_bytes = await file.read()
    if len(zip_bytes) > 50 * 1024 * 1024:
        raise HTTPException(400, "ZIP too large — maximum 50 MB")

    # ── Extract readable file summary (reuse verify logic) ──
    READABLE = {".py",".js",".jsx",".ts",".tsx",".html",".css",".json",".md",".txt",".yaml",".yml",".sql"}
    SKIP     = {"package-lock.json","yarn.lock","poetry.lock"}
    PRIORITY = {"package.json","requirements.txt","readme.md","main.py","app.py","index.js","index.ts"}

    file_list, content_parts = [], []
    total = 0
    MAX_TOTAL = 12000

    try:
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            names = sorted(zf.namelist(), key=lambda n: (0 if os.path.basename(n).lower() in PRIORITY else 1, n))
            for name in names:
                info = zf.getinfo(name)
                if info.is_dir(): continue
                base = os.path.basename(name).lower()
                ext  = os.path.splitext(name)[1].lower()
                file_list.append(name)
                if base in SKIP or ext not in READABLE or total >= MAX_TOTAL: continue
                try:
                    raw = zf.read(name).decode("utf-8", errors="replace")
                    snippet = raw[:2500] + ("\n...[truncated]" if len(raw) > 2500 else "")
                    entry = f"\n### {name}\n```\n{snippet}\n```"
                    content_parts.append(entry)
                    total += len(entry)
                except Exception:
                    pass
    except zipfile.BadZipFile:
        raise HTTPException(400, "Invalid or corrupted ZIP file")

    if not file_list:
        raise HTTPException(400, "The ZIP appears to be empty")

    content = "\n".join(content_parts)
    file_tree = "\n".join(file_list[:60])

    system = (
        "You are an expert engineering professor conducting a viva examination. "
        "A student has uploaded their project ZIP. Analyse the code, detect the tech stack, "
        "and generate exactly 8 viva questions with detailed model answers. "
        "Return ONLY a valid JSON object in this exact format:\n"
        '{\n'
        '  "detected_title": "Detected or inferred project name",\n'
        '  "detected_stack": ["Tech1", "Tech2"],\n'
        '  "questions": [\n'
        '    {"q": "Question?", "a": "Detailed 3-5 sentence answer", "concept": "Topic"}\n'
        '  ]\n'
        '}\n'
        "Mix basic, intermediate, and advanced questions based on what you see in the code. "
        "Make questions specific to the actual code — refer to real filenames, functions, or patterns found. "
        "Return ONLY the JSON. No markdown, no extra text."
    )

    title_hint = f"Provided title: {project_title}" if project_title else "Auto-detect from code"
    stack_hint = f"Provided stack: {tech_stack}" if tech_stack else "Auto-detect from files"

    user = (
        f"{title_hint}\n{stack_hint}\nCategory: {category}\n\n"
        f"=== FILE LIST ===\n{file_tree}\n\n"
        f"=== KEY FILE CONTENTS ===\n{content}\n\n"
        "Generate 8 targeted viva questions from this project code."
    )

    try:
        raw = groq_chat(system, user, max_tokens=2000)
        match = _re.search(r'\{.*\}', raw, _re.DOTALL)
        if not match:
            raise ValueError("No JSON in response")
        result = json.loads(match.group())
        return {
            "questions": result.get("questions", []),
            "detected_title": result.get("detected_title", project_title),
            "detected_stack": result.get("detected_stack", []),
        }
    except Exception as e:
        raise HTTPException(500, f"AI analysis failed: {str(e)}")
