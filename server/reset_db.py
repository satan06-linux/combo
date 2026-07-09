"""
reset_db.py — Drop all tables and recreate them fresh.

USE WITH CAUTION: This deletes ALL data.
Run only when you need a clean slate (e.g. schema changes during development).

Usage:
    python reset_db.py
"""

from database import engine, Base, init_db, is_sqlite, is_postgres
from sqlalchemy import text

TABLES = ["messages", "notifications", "projects", "settings", "users"]

print("=" * 50)
print("  Nexafian DB Reset")
print("=" * 50)
print("\n⚠️  WARNING: This will delete ALL data in the database.")
confirm = input("Type 'yes' to continue: ").strip().lower()
if confirm != "yes":
    print("Aborted.")
    exit(0)

print("\n[Info] Dropping all existing tables...")

with engine.connect() as conn:
    if is_sqlite:
        # SQLite: no foreign key enforcement by default, just drop in order
        for table in TABLES:
            conn.execute(text(f"DROP TABLE IF EXISTS {table}"))
        conn.commit()

    elif is_postgres:
        # PostgreSQL / Supabase: use CASCADE to handle foreign keys
        for table in TABLES:
            conn.execute(text(f"DROP TABLE IF EXISTS {table} CASCADE"))
        conn.commit()

    else:
        # MySQL: disable FK checks temporarily
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
        for table in TABLES:
            conn.execute(text(f"DROP TABLE IF EXISTS {table}"))
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
        conn.commit()

print("[OK] All tables dropped.")

print("\n[Info] Recreating tables and seeding admin accounts...")
init_db()

print("\n✅ Reset complete! Run 'python main.py' to start the server.")
