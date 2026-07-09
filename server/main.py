from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from limiter import limiter
import os
from dotenv import load_dotenv
from contextlib import asynccontextmanager
from database import init_db

# Load environment variables
load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Runs on app startup and shutdown
    Initialize database and create upload directory
    """
    # Init SQLite DB on startup
    init_db()
    
    # make sure uploads folder exists
    upload_path = os.getenv("UPLOAD_DIR", "uploads")
    os.makedirs(upload_path, exist_ok=True)
    
    yield
    # cleanup code would go here if needed

app = FastAPI(
    title="Nexafian Tech API",
    description="Freelance Project Marketplace – Professional software development services",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# attach rate limiter to app
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS configuration - allows frontend to talk to backend
origins = [
    os.getenv("FRONTEND_URL", "http://localhost:5173"),  # main dev server
    "http://localhost:3000",  # alternative port
    "http://localhost:5174",
    "http://localhost:5175",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # allow all HTTP methods
    allow_headers=["*"],  # allow all headers
)

# Serve uploaded files as static content
uploads_dir = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(uploads_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Import all the route modules
from routers import auth, projects, admin, users, notifications, chat, ai_tools, payments
from routers import verify

# Register all routers with their prefixes
app.include_router(auth.router,          prefix="/api/auth",          tags=["Authentication"])
app.include_router(projects.router,      prefix="/api/projects",      tags=["Projects"])
app.include_router(admin.router,         prefix="/api/admin",         tags=["Admin"])
app.include_router(users.router,         prefix="/api/users",         tags=["Users"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])
app.include_router(chat.router,          prefix="/api/chat",          tags=["Chat"])
app.include_router(ai_tools.router,      prefix="/api/ai",            tags=["AI Tools"])
app.include_router(payments.router,      prefix="/api/payments",      tags=["Payments"])
app.include_router(verify.router,        prefix="/api/verify",        tags=["Verification"])

# Root endpoint - just returns basic info
@app.get("/")
async def root():
    return {
        "message": "Nexafian Tech API", 
        "version": "1.0.0", 
        "status": "operational", 
        "docs": "/api/docs"
    }

# Health check endpoint for monitoring
@app.get("/api/health")
async def health():
    return {
        "status": "healthy", 
        "db": "SQLite", 
        "service": "Nexafian Tech"
    }

# Run the server if this file is executed directly
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
