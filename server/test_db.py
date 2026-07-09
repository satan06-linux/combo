"""
Quick MySQL connection test.
Run this to verify your database credentials before starting the server.

Usage:
    python test_db.py
"""

import os
from dotenv import load_dotenv

load_dotenv()

DB_HOST     = os.getenv("DB_HOST", "localhost")
DB_PORT     = os.getenv("DB_PORT", "3306")
DB_NAME     = os.getenv("DB_NAME", "nexafian")
DB_USER     = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

print(f"\n🔍 Testing MySQL connection...")
print(f"   Host     : {DB_HOST}:{DB_PORT}")
print(f"   Database : {DB_NAME}")
print(f"   User     : {DB_USER}")
print(f"   Password : {'*' * len(DB_PASSWORD) if DB_PASSWORD else '(empty)'}\n")

try:
    import pymysql
    conn = pymysql.connect(
        host=DB_HOST,
        port=int(DB_PORT),
        user=DB_USER,
        password=DB_PASSWORD,
        charset="utf8mb4",
        connect_timeout=5,
    )
    cursor = conn.cursor()
    cursor.execute("SELECT VERSION()")
    version = cursor.fetchone()[0]
    print(f"✅ Connected to MySQL {version}")

    # Check if database exists
    cursor.execute(f"SHOW DATABASES LIKE '{DB_NAME}'")
    exists = cursor.fetchone()
    if exists:
        print(f"✅ Database '{DB_NAME}' exists")
    else:
        print(f"ℹ️  Database '{DB_NAME}' does not exist yet — will be created on first run")

    conn.close()
    print("\n✅ All good! Run 'python setup.py' to initialise the database.")

except ImportError:
    print("❌ pymysql not installed. Run: pip install pymysql")

except Exception as e:
    print(f"❌ Connection failed: {e}")
    print("\nCheck your .env file:")
    print("  DB_HOST, DB_PORT, DB_USER, DB_PASSWORD")
    print("\nMake sure MySQL is running:")
    print("  Windows: Start MySQL from Services or XAMPP/WAMP")
