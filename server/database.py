from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, Text, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from passlib.context import CryptContext
import os
import enum
import datetime
import json
from dotenv import load_dotenv

load_dotenv()

# ─── Database Configuration ────────────────────────────────────────────────────
# Priority:
#   1. DATABASE_URL env var (Supabase, Railway, any Postgres/MySQL URL)
#   2. Individual DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD (MySQL)
#   3. SQLite fallback for local dev when nothing else connects

DB_HOST     = os.getenv("DB_HOST",     "localhost")
DB_PORT     = os.getenv("DB_PORT",     "3306")
DB_NAME     = os.getenv("DB_NAME",     "nexafian")
DB_USER     = os.getenv("DB_USER",     "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

_explicit_url = os.getenv("DATABASE_URL", "")

if _explicit_url:
    # Use the explicit DATABASE_URL directly (Supabase, Railway, etc.)
    DATABASE_URL = _explicit_url
    # asyncpg URLs need to be converted to psycopg2 for SQLAlchemy sync
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
else:
    DATABASE_URL = (
        f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}?charset=utf8mb4"
    )

is_sqlite = False
is_postgres = DATABASE_URL.startswith("postgresql")

try:
    if is_postgres:
        # Supabase / PostgreSQL
        engine = create_engine(
            DATABASE_URL,
            echo=False,
            pool_pre_ping=True,
            pool_recycle=1800,
            pool_size=5,
            max_overflow=10,
        )
        with engine.connect() as conn:
            pass
        print(f"[OK] Database engine configured: PostgreSQL/Supabase")
    else:
        # MySQL
        test_engine = create_engine(DATABASE_URL, pool_pre_ping=True)
        with test_engine.connect() as conn:
            pass
        test_engine.dispose()
        engine = create_engine(
            DATABASE_URL,
            echo=False,
            pool_pre_ping=True,
            pool_recycle=3600,
            pool_size=10,
            max_overflow=20,
        )
        print(f"[OK] Database engine configured: MySQL ({DB_HOST}:{DB_PORT})")

except Exception as e:
    print(f"[Warning] Could not connect to configured database: {e}")
    print("[Info] Falling back to SQLite local database for development...")
    DATABASE_URL = "sqlite:///./nexafian.db"
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        echo=False,
    )
    is_sqlite = True
    is_postgres = False
    print("[OK] Database engine configured: SQLite (local file)")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# password hashing setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ─── Status / Role Enums ──────────────────────────────────────────────────────

class ProjectStatus(str, enum.Enum):
    pending = "pending"
    reviewing = "reviewing"
    accepted = "accepted"
    rejected = "rejected"
    in_progress = "in_progress"
    completed = "completed"
    delivered = "delivered"
    cancelled = "cancelled"

class UserRole(str, enum.Enum):
    admin = "admin"
    client = "client"


# ─── Database Models ──────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    phone = Column(String(20), default="")
    role = Column(String(20), default="client")
    is_active = Column(Boolean, default=True)
    avatar = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)
    budget_min = Column(Float, default=0)
    budget_max = Column(Float, default=0)
    deadline = Column(String(50), default="")
    tech_stack = Column(Text, default="")       # stored as JSON string
    requirements = Column(Text, default="")
    files = Column(Text, default="")            # stored as JSON string
    status = Column(String(50), default="pending")
    client_id = Column(Integer, index=True)
    client_name = Column(String(100), default="")
    client_email = Column(String(200), default="")
    admin_notes = Column(Text, default="")
    rejection_reason = Column(Text, default="")
    progress_percentage = Column(Integer, default=0)
    estimated_delivery = Column(String(50), nullable=True)
    completed_file_url = Column(String(500), nullable=True)

    # Payment tracking - admin marks these manually after receiving payment
    advance_paid = Column(Boolean, default=False)
    final_paid = Column(Boolean, default=False)
    total_amount = Column(Float, nullable=True)
    advance_amount = Column(Float, nullable=True)
    final_amount = Column(Float, nullable=True)
    payment_notes = Column(Text, default="")

    # Client has 2-4 days to pay advance or project gets cancelled
    advance_deadline = Column(DateTime, nullable=True)
    advance_deadline_days = Column(Integer, default=3)

    # Track which admin reviewed this
    reviewed_by = Column(String(100), default="")
    reviewed_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)


class Setting(Base):
    __tablename__ = "settings"

    key = Column(String(100), primary_key=True)
    value = Column(Text, nullable=False)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String(50), index=True)    # int id or "admin"
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(20), default="info")   # info | success | warning | error
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(Integer, index=True)
    sender_id = Column(Integer)
    sender_name = Column(String(100), default="")
    sender_role = Column(String(20), default="client")
    message = Column(Text, nullable=False)
    message_type = Column(String(20), default="text")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


# ─── Utility Functions ────────────────────────────────────────────────────────

def get_db():
    """Dependency that yields a DB session and closes it when done"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def to_list(val: str):
    """Parse a JSON list from a DB text field. Returns empty list on failure."""
    if not val:
        return []
    try:
        return json.loads(val)
    except Exception:
        return []


def from_list(lst: list):
    """Convert a Python list to JSON string for storing in DB"""
    return json.dumps(lst) if lst else "[]"


def _seed_admin(db: Session, name: str, email: str, password: str):
    """Create an admin account if it doesn't already exist"""
    existing = db.query(User).filter(User.email == email).first()
    if not existing:
        hashed = pwd_context.hash(password)
        db.add(User(
            name=name,
            email=email,
            password=hashed,
            role="admin",
            is_active=True,
            phone=""
        ))
        db.commit()
        print(f"[OK] Admin account created: {email}")
    else:
        print(f"[Info] Admin account already exists: {email}")


def init_db():
    """
    Creates all tables and seeds default admin accounts.
    Supports PostgreSQL (Supabase), MySQL, and SQLite.
    Called once on app startup.
    """
    if not is_sqlite and not is_postgres:
        # MySQL only: auto-create the database schema if it doesn't exist
        try:
            from sqlalchemy import text
            base_url = DATABASE_URL.rsplit(f"/{DB_NAME}", 1)[0]
            temp_engine = create_engine(
                f"{base_url}/?charset=utf8mb4",
                echo=False,
                pool_pre_ping=True,
            )
            with temp_engine.connect() as conn:
                conn.execute(text(
                    f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` "
                    f"CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                ))
                conn.commit()
            temp_engine.dispose()
            print(f"[OK] MySQL database '{DB_NAME}' schema created/verified")
        except Exception as e:
            print(f"[Warning] Could not auto-create MySQL schema: {e}")

    # For Supabase/PostgreSQL and SQLite — tables are created directly
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        _seed_admin(
            db,
            name=os.getenv("ADMIN1_NAME", "Super Admin"),
            email=os.getenv("ADMIN1_EMAIL", "admin@nexafian.tech"),
            password=os.getenv("ADMIN1_PASSWORD", "Admin@Nexafian2024"),
        )
        _seed_admin(
            db,
            name=os.getenv("ADMIN2_NAME", "Admin Two"),
            email=os.getenv("ADMIN2_EMAIL", "admin2@nexafian.tech"),
            password=os.getenv("ADMIN2_PASSWORD", "Admin2@Nexafian2024"),
        )
        # Seed default feature flags
        feature_flags = db.query(Setting).filter(Setting.key == "feature_flags").first()
        if not feature_flags:
            default_flags = {
                "idea_generator": True,
                "roadmap_builder": True,
                "architecture": True,
                "docs_generator": True,
                "viva_prep": True,
                "ai_chat": True
            }
            db.add(Setting(key="feature_flags", value=json.dumps(default_flags)))
            db.commit()
            print("[OK] Default feature flags seeded")
    finally:
        db.close()

    print("[OK] Database tables loaded successfully.")
