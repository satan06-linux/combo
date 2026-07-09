# Nexafian Backend — Setup Guide

FastAPI + MySQL backend for the Nexafian Tech project marketplace.

---

## Prerequisites

- Python 3.10+
- MySQL 8.0+ (or XAMPP / WAMP / MySQL Workbench)

---

## Step 1 — Configure your database

Edit `server/.env` and set your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nexafian
DB_USER=root
DB_PASSWORD=yourpassword
```

If your MySQL root has no password (default XAMPP), leave `DB_PASSWORD=` empty.

---

## Step 2 — Test the connection

```bash
cd startup/server
python test_db.py
```

You should see `✅ Connected to MySQL`.

---

## Step 3 — Install dependencies & initialise database

```bash
python setup.py
```

This will:
- Install all Python packages from `requirements.txt`
- Create the `nexafian` database automatically
- Create all tables (`users`, `projects`, `notifications`, `messages`)
- Seed two admin accounts

---

## Step 4 — Start the server

```bash
python main.py
```

Server runs at: `http://localhost:8000`  
API docs at: `http://localhost:8000/api/docs`

---

## Default Admin Accounts

| Email | Password |
|-------|----------|
| admin@nexafian.tech | Admin@Nexafian2024 |
| admin2@nexafian.tech | Admin2@Nexafian2024 |

Change these in `.env` before going to production.

---

## Database Tables

| Table | Purpose |
|-------|---------|
| `users` | All user accounts (clients + admins) |
| `projects` | Project submissions and status tracking |
| `notifications` | In-app notifications per user |
| `messages` | Project chat messages |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new client |
| POST | `/api/auth/login` | Login |
| GET | `/api/projects/my-projects` | Client's projects |
| POST | `/api/projects/submit` | Submit new project |
| GET | `/api/admin/dashboard` | Admin stats |
| GET | `/api/admin/projects` | All projects |
| POST | `/api/projects/{id}/review` | Accept/reject project |
| POST | `/api/projects/{id}/confirm-advance` | Confirm advance payment |

Full docs: `http://localhost:8000/api/docs`

---

## Running Frontend + Backend Together

**Terminal 1 — Backend:**
```bash
cd startup/server
python main.py
```

**Terminal 2 — Frontend:**
```bash
cd startup/client
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:8000`
