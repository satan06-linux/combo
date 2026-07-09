# NexaBuild Studio — Full-Stack Freelance Project Portal

A complete, production-ready client portal for a freelance software studio. Clients submit projects, the admin reviews and quotes, clients pay via UPI, you build and deliver — with AI tools, real-time chat, delivery verification, and profile management all built in.

Live demo: your deployment URL here  
Built with: React + FastAPI + Groq AI + SQLite/MySQL/Supabase

---

## What This Is

NexaBuild Studio is not a simple portfolio site. It is a full SaaS-style platform that handles the entire freelance workflow end-to-end:

- Clients register, submit project requests with files and budget
- Admin reviews, sets the price, accepts or rejects with notes
- Client pays 50% advance via auto-generated UPI QR code
- Admin confirms payment, work begins, progress is tracked
- Admin uploads completed files, project is marked delivered
- Client pays final 50%, admin confirms, project is complete
- Both sides chat in real-time through the Messages system
- Clients can verify delivered code with the AI ZIP verifier

Everything runs on a single codebase. No Razorpay. No Stripe. Money goes straight to your UPI ID.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS v4 + Framer Motion |
| Backend | FastAPI (Python 3.11) |
| Database | SQLite (dev) / MySQL / PostgreSQL / Supabase |
| Auth | JWT (python-jose) + bcrypt passwords |
| AI | Groq API — llama3-70b-8192 (free tier) |
| Payments | Manual UPI QR — no gateway fees |
| Email | Gmail SMTP with HTML templates + sandbox fallback |
| Rate limiting | slowapi |
| File storage | Local uploads folder (swap for S3 in production) |

---

## Feature List

### Client Side
- Register and log in with JWT auth
- Submit project requests with title, description, category, budget, deadline, tech stack, and file uploads (up to 10 MB each)
- Dashboard with project count stats and filterable project list
- Project detail page — visual progress stepper, UPI QR with countdown timer, payment summary, AI delivery verifier
- Messages page — real-time chat with the NexaBuild team, admin replies show Creator/Worker badge
- Profile page — upload avatar, edit name and phone, change password
- In-app notifications for every status change
- Free AI tools (no login required)

### Admin Side
- Dashboard with live stats — total projects, pending, in progress, completed, revenue
- All Projects page — filter by status, click any project to open full detail popup
- Review modal — accept with price and payment deadline, or reject with reason
- Update modal — change status, progress %, amounts, notes, estimated delivery
- Upload Delivery button — upload completed ZIP, auto-marks project as Delivered
- Confirm Advance and Confirm Final buttons — one click to move project forward
- Cancel overdue projects — for clients who missed the advance deadline
- Messages page — see all project chats, reply as Creator (SuperAdmin) or Worker (Admin)
- Users page — list all client accounts, toggle active/inactive
- Admin Accounts page — create new admins, reset passwords
- Feature flag board — toggle each AI tool on/off instantly (peak load protection)

### Free AI Tools (no login needed)
| Tool | What it does |
|---|---|
| Roadmap Builder | Phase-by-phase development plan from your project idea |
| Architecture Generator | System layers, tech stack, and folder structure |
| Docs Generator | Abstract, synopsis, README, PPT outline, report structure |
| Viva Prep | 8 Q&As from project title OR from uploaded ZIP file |
| AI Chat | General coding assistant — concepts, code, architecture |

Each tool has a "Submit a Project" CTA to convert free users into clients.

### AI Delivery Verifier
After a project is delivered, the client can upload the ZIP file they received. The AI reads key files (package.json, requirements.txt, main files, README) and compares them against the original project brief. It returns:
- An overall match score (0–100%)
- A verdict (Excellent / Good / Partial / Poor Match)
- Per-check results (Tech Stack, Core Features, Code Quality, Project Structure, Requirements Match)
- A list of missing features and bonus extras
- A recommendation for the client

---

## Project Structure

```
startup/
├── client/                     # React frontend (Vite)
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js        # Axios instance with JWT interceptor
│   │   ├── components/
│   │   │   ├── AppLayout.jsx   # Auth-aware layout wrapper
│   │   │   ├── FeatureLockOverlay.jsx
│   │   │   ├── InquiryForm.jsx # Pre-sales enquiry (no login needed)
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProjectVerifier.jsx  # AI ZIP verifier component
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── ToolCTA.jsx     # "Build this for me" CTA on AI tools
│   │   │   └── WhatsAppButton.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx # JWT + user state + updateUser
│   │   ├── hooks/
│   │   │   └── useSEO.js       # Sets title + meta tags per page
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminManagePage.jsx
│   │   │   ├── AdminMessagesPage.jsx  # Admin chat with Creator/Worker labels
│   │   │   ├── AdminProjectsPage.jsx  # Click-to-popup project details
│   │   │   ├── AdminUsersPage.jsx
│   │   │   ├── ClientDashboard.jsx
│   │   │   ├── HomePage.jsx           # Portfolio, pricing, inquiry form
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MessagesPage.jsx       # Client chat
│   │   │   ├── ProfilePage.jsx        # Avatar upload, profile edit
│   │   │   ├── ProjectDetailPage.jsx  # Progress stepper, UPI QR, verifier
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── SubmitProjectPage.jsx
│   │   │   └── tools/
│   │   │       ├── AIChatPage.jsx
│   │   │       ├── ArchitecturePage.jsx
│   │   │       ├── DocsGeneratorPage.jsx
│   │   │       ├── RoadmapBuilderPage.jsx
│   │   │       └── VivaPrepPage.jsx
│   └── index.html
│
├── server/                     # FastAPI backend
│   ├── routers/
│   │   ├── admin.py            # Dashboard, projects, users, feature flags
│   │   ├── ai_tools.py         # All AI endpoints including viva-from-zip
│   │   ├── auth.py             # Register, login, profile, change-password, inquiry
│   │   ├── chat.py             # Project messages
│   │   ├── notifications.py    # In-app alerts
│   │   ├── payments.py         # UPI details
│   │   ├── projects.py         # Full project lifecycle
│   │   ├── users.py            # Profile, avatar upload
│   │   └── verify.py           # AI ZIP verification
│   ├── auth.py                 # JWT helpers, password hashing, dependencies
│   ├── database.py             # SQLAlchemy models + DB init + seeding
│   ├── email_service.py        # HTML email sender with sandbox fallback
│   ├── limiter.py              # Rate limiter setup
│   ├── main.py                 # FastAPI app, CORS, router registration
│   ├── models.py               # Pydantic request/response models
│   ├── requirements.txt
│   ├── setup.py                # First-time setup script
│   ├── .env.example            # Template for environment variables
│   └── reset_db.py             # ⚠️ Drop and recreate all tables
```

---

## Payment Flow (Full Detail)

```
1. Client submits project request
         ↓
2. Admin reviews → sets total amount → accepts
   (Client gets 2–4 days to pay advance)
         ↓
3. Client sees auto-generated UPI QR on project page
   • QR opens any UPI app (GPay, PhonePe, Paytm, BHIM)
   • Amount pre-filled to exact 50% advance
   • Countdown timer shows deadline
         ↓
4. Client pays → sends transaction ID in Messages
         ↓
5. Admin confirms advance in All Projects page
   → Project moves to "In Progress"
         ↓
6. Admin updates progress % as work continues
         ↓
7. Admin uploads completed ZIP → project moves to "Delivered"
         ↓
8. Client downloads files → verifies with AI if needed
   → Pays final 50% via UPI QR
         ↓
9. Admin confirms final payment
   → Project moves to "Completed"
```

No payment gateway. No fees. UPI ID is set in your `.env` file.

---

## Admin Role System

| Role | Label | Who |
|---|---|---|
| SuperAdmin | 👑 Creator | First admin — `admin@nexafian.tech` |
| Admin | 🔧 Worker | All other admins created via Admin Accounts page |

In the Messages page, SuperAdmin's messages always show "Creator" badge. Regular admin messages show "Worker" badge. Clients see these labels so they know who they are talking to.

SuperAdmin can optionally notify a specific Worker admin when replying.

---

## Setup — Step by Step

### Prerequisites
- Python 3.11+
- Node.js 18+
- A Groq API key (free at [console.groq.com](https://console.groq.com))

### Step 1 — Clone the repo

```bash
git clone https://github.com/satan06-linux/combo.git
cd combo
```

### Step 2 — Configure environment variables

```bash
cd server
cp .env.example .env
```

Open `server/.env` and fill in:

```env
# Required — get free at console.groq.com
GROQ_API_KEY=your_groq_api_key_here

# Your UPI payment details (shown to clients on QR screen)
UPI_ID=yourname@upi
UPI_NAME=Your Name

# Admin accounts (created on first startup)
ADMIN1_NAME=Super Admin
ADMIN1_EMAIL=admin@yourdomain.com
ADMIN1_PASSWORD=YourSecurePassword123

# JWT secret — change this to something random
SECRET_KEY=your_random_secret_key_here

# Frontend URL (for CORS and email links)
FRONTEND_URL=http://localhost:5173
```

**Database (choose one):**

Option A — Supabase (recommended for production, free):
```env
DATABASE_URL=postgresql://postgres:PASSWORD@db.xxxx.supabase.co:5432/postgres
```

Option B — Local MySQL:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nexafian
DB_USER=root
DB_PASSWORD=yourpassword
```

Option C — Nothing. SQLite file is used automatically for local dev.

**Email (optional — sandbox mode saves emails as HTML files if not set):**
```env
SMTP_EMAIL=your@gmail.com
SMTP_PASSWORD=your_16char_app_password
```

### Step 3 — Run first-time setup

```bash
cd server
python setup.py
```

This installs Python dependencies, connects to the database, creates all tables, and seeds admin accounts.

### Step 4 — Start the backend

```bash
python main.py
```

- API: `http://localhost:8000`
- Swagger docs: `http://localhost:8000/api/docs`

### Step 5 — Start the frontend

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

- App: `http://localhost:5173`

### Step 6 — Log in as admin

Go to `http://localhost:5173/login` and use the admin credentials you set in `.env`.

---

## API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new client |
| POST | `/api/auth/login` | Login, returns JWT |
| PUT | `/api/auth/profile` | Update name/phone |
| POST | `/api/auth/change-password` | Change password |
| POST | `/api/auth/inquiry` | Anonymous pre-sales enquiry |
| GET | `/api/projects/my-projects` | Client's own projects |
| POST | `/api/projects/submit` | Submit a new project |
| POST | `/api/projects/{id}/review` | Admin: accept or reject |
| POST | `/api/projects/{id}/confirm-advance` | Admin: confirm advance paid |
| POST | `/api/projects/{id}/confirm-final` | Admin: confirm final paid |
| POST | `/api/projects/{id}/upload-completed` | Admin: upload delivery ZIP |
| PUT | `/api/projects/{id}/status` | Admin: update progress/notes |
| POST | `/api/projects/{id}/cancel` | Admin: cancel overdue project |
| GET | `/api/admin/dashboard` | Admin stats |
| GET | `/api/admin/projects` | All projects (paginated) |
| GET | `/api/admin/users` | All client accounts |
| PUT | `/api/admin/features` | Toggle AI tool feature flags |
| GET | `/api/chat/{id}/messages` | Get project chat messages |
| POST | `/api/chat/{id}/messages` | Send a message |
| GET | `/api/notifications/` | Get notifications |
| PUT | `/api/notifications/mark-all-read` | Mark all read |
| POST | `/api/users/avatar` | Upload profile avatar |
| DELETE | `/api/users/avatar` | Remove avatar |
| POST | `/api/ai/ideas` | Generate project ideas |
| POST | `/api/ai/roadmap` | Generate roadmap |
| POST | `/api/ai/architecture` | Generate architecture |
| POST | `/api/ai/docs` | Generate documentation |
| POST | `/api/ai/viva` | Generate viva questions by title |
| POST | `/api/ai/viva-from-zip` | Generate viva questions from ZIP |
| POST | `/api/ai/chat` | AI chat assistant |
| POST | `/api/verify/verify-project/{id}` | AI ZIP delivery verifier |

---

## Database Tables

| Table | Purpose |
|---|---|
| `users` | Clients and admins with roles, avatar, active status |
| `projects` | Full project lifecycle — status, payments, files, notes |
| `messages` | Real-time chat per project |
| `notifications` | In-app alerts for clients and admins |
| `settings` | Feature flags and app config (JSON) |

---

## Deploying to Production

### Backend — Render (free tier)

1. Push to GitHub
2. [render.com](https://render.com) → New Web Service → connect repo
3. Root directory: `server`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add all `.env` variables in the Environment tab
6. Deploy

Keep it alive with UptimeRobot:
- URL: `https://your-app.onrender.com/api/health`
- Interval: 14 minutes

### Frontend — Netlify (free tier)

1. [netlify.com](https://netlify.com) → New site → connect repo
2. Base directory: `client`
3. Build command: `npm run build`
4. Publish directory: `client/dist`
5. Add env var: `VITE_API_URL=https://your-backend.onrender.com`
6. Deploy

### Database — Supabase (free tier)

Set `DATABASE_URL` in your Render environment variables to your Supabase connection string. Done.

---

## Useful Scripts

| Script | What it does |
|---|---|
| `python setup.py` | Install deps, create tables, seed admins |
| `python main.py` | Start the backend server |
| `python reset_db.py` | ⚠️ Drop all tables and recreate (deletes everything) |
| `python test_db.py` | Test database connection |
| `npm run dev` | Start frontend dev server |
| `npm run build` | Build frontend for production |

---

## Environment Variables Reference

See `server/.env.example` for the complete list. Key variables:

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | Yes | Groq API key for all AI features |
| `SECRET_KEY` | Yes | JWT signing secret — change in production |
| `UPI_ID` | Yes | Your UPI ID shown on payment QR |
| `UPI_NAME` | Yes | Your name shown on payment QR |
| `ADMIN1_EMAIL` | Yes | SuperAdmin email |
| `ADMIN1_PASSWORD` | Yes | SuperAdmin password |
| `DATABASE_URL` | No | Full DB URL (Supabase/Postgres). Falls back to MySQL then SQLite |
| `SMTP_EMAIL` | No | Gmail address for email notifications |
| `SMTP_PASSWORD` | No | Gmail app password (16 chars) |
| `FRONTEND_URL` | No | Your deployed frontend URL for CORS and email links |

---

## Security Notes

- `.env` is in `.gitignore` — never committed
- Passwords are hashed with bcrypt
- JWT tokens expire after 24 hours
- File uploads are validated for type and size (10 MB max for projects, 5 MB for avatars)
- Rate limiting on all AI endpoints (5/minute) and auth endpoints (10/minute)
- Admin-only routes protected by `get_admin_user` dependency
- SuperAdmin-only actions (feature flags) check email against env variable

---

## License

MIT — use freely, give credit if you build on it.

---

##Built by NexaBuild Studio · [nexafian.tech](https://nexafian.tech)
