-- ============================================================
-- Nexafian Tech — Database Schema
-- Works with: PostgreSQL (Supabase) | MySQL | SQLite
-- ============================================================
-- HOW TO USE THIS FILE:
--
-- Option A — Supabase (recommended):
--   1. Go to supabase.com → your project → SQL Editor
--   2. Paste this entire file and click Run
--   3. Done. All tables created.
--
-- Option B — MySQL (local):
--   mysql -u root -p nexafian < schema.sql
--
-- Option C — Let the server auto-create (easiest):
--   Just run: python setup.py
--   The server creates all tables automatically on first startup.
-- ============================================================


-- ── Users ─────────────────────────────────────────────────────────────────────
-- Stores both client accounts and admin accounts.
-- role: 'client' | 'admin'

CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(200)  UNIQUE NOT NULL,
    password    VARCHAR(255)  NOT NULL,
    phone       VARCHAR(20)   DEFAULT '',
    role        VARCHAR(20)   DEFAULT 'client',
    is_active   BOOLEAN       DEFAULT TRUE,
    avatar      VARCHAR(500)  DEFAULT '',
    created_at  TIMESTAMP     DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);


-- ── Projects ──────────────────────────────────────────────────────────────────
-- Core table. One row per client project submission.
--
-- status flow:
--   pending → accepted/rejected
--   accepted → in_progress (after advance paid)
--   in_progress → delivered (after you upload files)
--   delivered → completed (after final payment confirmed)
--   accepted → cancelled (if advance not paid in time)
--
-- tech_stack and files are stored as JSON arrays (text).
-- Payment fields are set by admin after manual UPI confirmation.

CREATE TABLE IF NOT EXISTS projects (
    id                    SERIAL PRIMARY KEY,
    title                 VARCHAR(200)  NOT NULL,
    description           TEXT          NOT NULL,
    category              VARCHAR(100)  NOT NULL,
    budget_min            FLOAT         DEFAULT 0,
    budget_max            FLOAT         DEFAULT 0,
    deadline              VARCHAR(50)   DEFAULT '',
    tech_stack            TEXT          DEFAULT '[]',
    requirements          TEXT          DEFAULT '',
    files                 TEXT          DEFAULT '[]',
    status                VARCHAR(50)   DEFAULT 'pending',

    -- Client info (denormalized for quick access)
    client_id             INTEGER       NOT NULL,
    client_name           VARCHAR(100)  DEFAULT '',
    client_email          VARCHAR(200)  DEFAULT '',

    -- Admin review
    admin_notes           TEXT          DEFAULT '',
    rejection_reason      TEXT          DEFAULT '',
    reviewed_by           VARCHAR(100)  DEFAULT '',
    reviewed_at           TIMESTAMP     NULL,

    -- Progress tracking
    progress_percentage   INTEGER       DEFAULT 0,
    estimated_delivery    VARCHAR(50)   NULL,
    completed_file_url    VARCHAR(500)  NULL,

    -- Payment (all set manually by admin after UPI confirmation)
    total_amount          FLOAT         NULL,
    advance_amount        FLOAT         NULL,
    final_amount          FLOAT         NULL,
    advance_paid          BOOLEAN       DEFAULT FALSE,
    final_paid            BOOLEAN       DEFAULT FALSE,
    payment_notes         TEXT          DEFAULT '',

    -- Advance payment deadline (2-4 days after acceptance)
    advance_deadline      TIMESTAMP     NULL,
    advance_deadline_days INTEGER       DEFAULT 3,

    created_at            TIMESTAMP     DEFAULT NOW(),
    updated_at            TIMESTAMP     DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_client_id ON projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_status    ON projects(status);


-- ── Messages ──────────────────────────────────────────────────────────────────
-- Project chat messages between client and admin.
-- sender_role: 'client' | 'admin'
-- message_type: 'text' | 'file'

CREATE TABLE IF NOT EXISTS messages (
    id            SERIAL PRIMARY KEY,
    project_id    INTEGER       NOT NULL,
    sender_id     INTEGER       NOT NULL,
    sender_name   VARCHAR(100)  DEFAULT '',
    sender_role   VARCHAR(20)   DEFAULT 'client',
    message       TEXT          NOT NULL,
    message_type  VARCHAR(20)   DEFAULT 'text',
    created_at    TIMESTAMP     DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_project_id ON messages(project_id);


-- ── Notifications ─────────────────────────────────────────────────────────────
-- In-app notifications per user.
-- user_id: integer user id as string, or 'admin' for admin notifications.
-- type: 'info' | 'success' | 'warning' | 'error'

CREATE TABLE IF NOT EXISTS notifications (
    id          SERIAL PRIMARY KEY,
    user_id     VARCHAR(50)   NOT NULL,
    title       VARCHAR(200)  NOT NULL,
    message     TEXT          NOT NULL,
    type        VARCHAR(20)   DEFAULT 'info',
    is_read     BOOLEAN       DEFAULT FALSE,
    created_at  TIMESTAMP     DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);


-- ── Settings ──────────────────────────────────────────────────────────────────
-- Key-value store for feature flags and app configuration.
-- Seeded automatically by setup.py with default feature flags.

CREATE TABLE IF NOT EXISTS settings (
    key    VARCHAR(100)  PRIMARY KEY,
    value  TEXT          NOT NULL
);


-- ── Default Feature Flags ─────────────────────────────────────────────────────
-- Insert default feature flags if not already present.
-- These control which free AI tools are visible on the homepage.

INSERT INTO settings (key, value)
VALUES (
    'feature_flags',
    '{"idea_generator":true,"roadmap_builder":true,"architecture":true,"docs_generator":true,"viva_prep":true,"ai_chat":true}'
)
ON CONFLICT (key) DO NOTHING;


-- ============================================================
-- DONE. All tables created.
--
-- Next step: run setup.py to install dependencies and
-- seed the admin accounts, OR start the server directly
-- with: python main.py
-- ============================================================
