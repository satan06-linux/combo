# Nexafian Tech — Project Management Platform

A full-stack freelance project marketplace. Clients submit projects, you review and quote, they pay via UPI QR code, you build and deliver.

---

## How the Payment Flow Works

```
Client submits project
        ↓
You review in admin panel → set total cost → accept
        ↓
Client sees UPI QR code on their project page
  • QR auto-generated for exact advance amount (50%)
  • Works with GPay, PhonePe, Paytm, BHIM
  • Countdown timer shows payment deadline (2-4 days)
        ↓
Client pays → sends transaction ID in project chat
        ↓
You confirm in admin panel → project moves to "In Progress"
        ↓
You build → upload completed files → project moves to "Delivered"
        ↓
Client pays final 50% → you confirm → project "Completed"
```

No Razorpay. No Stripe. Money goes directly to your UPI ID.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS + Framer Motion |
| Backend | FastAPI (Python) |
| Database | Supabase (PostgreSQL) / MySQL / SQLite |
| Auth | JWT tokens |
| AI Tools | Groq API (llama-3.3-70b) — free tier |
| Payments | Manual UPI QR (your UPI ID) |

---

## Setup — Step by Step

### Step 1 — Configure your database

**Option A: Supabase (recommended — free, no setup needed)**

1. Go to [supabase.com](https://supabase.com) → Create a new project
2. Wait ~2 minutes for it to provision
3. Go to **Settings → Database → Connection string** → copy the **URI**
4. Open `server/.env` and add:
   ```
   DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.xxxx.supabase.co:5432/postgres
   ```
5. That's it. Skip to Step 2.

**Option B: Local MySQL (for local development)**

1. Make sure MySQL is running (XAMPP, WAMP, or native install)
2. Open `server/.env` and set:
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=nexafian
   DB_USER=root
   DB_PASSWORD=yourpassword
   ```
3. The database `nexafian` will be created automatically.

**Option C: No database (quickest local test)**

Don't set anything. The server falls back to SQLite automatically.
A file `nexafian.db` will be created in the `server/` folder.

---

### Step 2 — Configure your UPI ID

Open `server/.env` and set your UPI details:
```
UPI_ID=9381805225@fam
UPI_NAME=Your Name
```

This is what clients will see on the payment QR screen.

---

### Step 3 — Configure email notifications (optional but recommended)

Open `server/.env` and set:
```
SMTP_EMAIL=your@gmail.com
SMTP_PASSWORD=your_16char_app_password
```

To get the app password:
1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Security → 2-Step Verification → App passwords
3. Select "Mail" → Generate → copy the 16-character password

---

### Step 4 — Run setup

```bash
cd server
python setup.py
```

This installs all dependencies, connects to your database, creates all tables, and seeds admin accounts.

---

### Step 5 — Start the backend

```bash
cd server
python main.py
```

Backend runs at: `http://localhost:8000`
API docs at: `http://localhost:8000/api/docs`

---

### Step 6 — Start the frontend

Open a new terminal:
```bash
cd client
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Database Tables

| Table | What it stores |
|---|---|
| `users` | Client and admin accounts |
| `projects` | All project submissions with full lifecycle tracking |
| `messages` | Project chat between client and admin |
| `notifications` | In-app alerts (payment due, status updates, etc.) |
| `settings` | Feature flags and app configuration |

---

## Admin Accounts

Default accounts created by `setup.py`:

| Email | Password |
|---|---|
| admin@nexafian.tech | Admin@Nexafian2024 |
| admin2@nexafian.tech | Admin2@Nexafian2024 |

**Change these in `server/.env` before going live.**

---

## Useful Scripts

| Script | What it does |
|---|---|
| `python setup.py` | First-time setup — install deps + create tables + seed admins |
| `python main.py` | Start the backend server |
| `python reset_db.py` | ⚠️ Drop all tables and recreate (deletes all data) |
| `python test_db.py` | Test database connection |

---

## Deploying to Production

### Backend (Render — free tier)

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service → connect repo
3. Set root directory: `server`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add all your `.env` variables in the Environment tab
6. Deploy

To prevent Render's free tier from sleeping, add a UptimeRobot monitor:
- URL: `https://your-app.onrender.com/api/health`
- Interval: 14 minutes

### Frontend (Netlify — free tier)

1. Go to [netlify.com](https://netlify.com) → New site → connect repo
2. Set base directory: `client`
3. Build command: `npm run build`
4. Publish directory: `client/dist`
5. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com`
6. Deploy

### Database (Supabase — free tier)

Already set up in Step 1. Nothing extra needed for production.

---

## Environment Variables Reference

See `server/.env.example` for the full list with descriptions.

---

Built by Nexafian Tech
