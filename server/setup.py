"""
setup.py — Nexafian Backend First-Time Setup
─────────────────────────────────────────────
Run this ONCE before starting the server for the first time.

What it does:
  1. Installs all Python dependencies from requirements.txt
  2. Connects to your configured database (Supabase / MySQL / SQLite)
  3. Creates all tables automatically
  4. Seeds two default admin accounts

Usage:
    python setup.py
"""

import subprocess
import sys
import os

def run(cmd):
    print(f"\n▶  {cmd}")
    result = subprocess.run(cmd, shell=True)
    if result.returncode != 0:
        print(f"❌ Command failed: {cmd}")
        sys.exit(1)

print("=" * 55)
print("  Nexafian Backend — First Time Setup")
print("=" * 55)

# ── Step 1: Install dependencies ──────────────────────────────
print("\n📦 Step 1: Installing Python dependencies...")
run(f"{sys.executable} -m pip install -r requirements.txt")

# ── Step 2: Detect which database is configured ───────────────
print("\n🔍 Step 2: Detecting database configuration...")

db_url = os.getenv("DATABASE_URL", "")
db_host = os.getenv("DB_HOST", "localhost")

if db_url and "supabase" in db_url.lower():
    print("   → Supabase (PostgreSQL) detected via DATABASE_URL")
elif db_url and db_url.startswith("postgresql"):
    print("   → PostgreSQL detected via DATABASE_URL")
elif db_url and db_url.startswith("mysql"):
    print("   → MySQL detected via DATABASE_URL")
elif db_host != "localhost":
    print(f"   → MySQL detected at {db_host}")
else:
    print("   → No DATABASE_URL set. Will try MySQL, fallback to SQLite.")

# ── Step 3: Initialize database ───────────────────────────────
print("\n🗄️  Step 3: Initialising database tables...")
try:
    from database import init_db, is_sqlite, is_postgres
    init_db()

    if is_sqlite:
        print("\n   ℹ️  Running on SQLite (local file: nexafian.db)")
        print("   This is fine for development but not for production.")
        print("   For production, set DATABASE_URL in your .env file.")
    elif is_postgres:
        print("\n   ✅ Connected to PostgreSQL/Supabase successfully.")
    else:
        print("\n   ✅ Connected to MySQL successfully.")

except Exception as e:
    print(f"\n❌ Database setup failed: {e}")
    print("\n── Troubleshooting ──────────────────────────────────────")
    print("For Supabase:")
    print("  1. Go to supabase.com → your project → Settings → Database")
    print("  2. Copy the 'Connection string (URI)' under 'Connection string'")
    print("  3. Add to .env:  DATABASE_URL=postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres")
    print("\nFor MySQL:")
    print("  1. Make sure MySQL is running")
    print("  2. Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME in .env")
    print("\nFor local dev (no database):")
    print("  Just delete DATABASE_URL from .env — SQLite will be used automatically.")
    sys.exit(1)

# ── Done ──────────────────────────────────────────────────────
print("\n" + "=" * 55)
print("  ✅ Setup complete!")
print("=" * 55)
print("\nDefault admin accounts created:")
print(f"  Email:    {os.getenv('ADMIN1_EMAIL', 'admin@nexafian.tech')}")
print(f"  Password: {os.getenv('ADMIN1_PASSWORD', 'Admin@Nexafian2024')}")
print("\n⚠️  Change these passwords in your .env before going live!")
print("\nTo start the server:")
print("   python main.py")
print("\nAPI docs:")
print("   http://localhost:8000/api/docs")
print("\nFrontend (run in a separate terminal):")
print("   cd ../client && npm install && npm run dev")
