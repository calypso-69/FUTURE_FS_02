// models/db.js — SQLite database initialization and schema
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/crm.db');

// Ensure data directory exists
const fs = require('fs');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

// Enable WAL mode for performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Schema ────────────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT UNIQUE NOT NULL,
    password    TEXT NOT NULL,
    avatar      TEXT,
    role        TEXT DEFAULT 'admin',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS leads (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT,
    phone         TEXT,
    company       TEXT,
    status        TEXT DEFAULT 'New',           -- New | Contacted | Qualified | Converted | Lost
    priority      TEXT DEFAULT 'Medium',        -- High | Medium | Low
    source        TEXT DEFAULT 'Manual',        -- Instagram | Facebook | Walk-in | Referral | Website | Cold Call | Manual
    tags          TEXT DEFAULT '[]',            -- JSON array of tag strings
    value         REAL DEFAULT 0,               -- Estimated deal value
    assigned_to   TEXT,
    follow_up_at  DATETIME,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id       TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS notes (
    id          TEXT PRIMARY KEY,
    lead_id     TEXT NOT NULL,
    content     TEXT NOT NULL,
    type        TEXT DEFAULT 'note',  -- note | call | email | meeting
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id     TEXT NOT NULL,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS activities (
    id          TEXT PRIMARY KEY,
    lead_id     TEXT,
    user_id     TEXT NOT NULL,
    action      TEXT NOT NULL,        -- created_lead | updated_status | added_note | deleted_lead
    description TEXT,
    meta        TEXT DEFAULT '{}',    -- JSON metadata
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id          TEXT PRIMARY KEY,
    lead_id     TEXT,
    user_id     TEXT NOT NULL,
    title       TEXT NOT NULL,
    due_date    DATETIME,
    completed   INTEGER DEFAULT 0,
    priority    TEXT DEFAULT 'Medium',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- Index for performance
  CREATE INDEX IF NOT EXISTS idx_leads_user ON leads(user_id);
  CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
  CREATE INDEX IF NOT EXISTS idx_notes_lead ON notes(lead_id);
  CREATE INDEX IF NOT EXISTS idx_activities_user ON activities(user_id);
  CREATE INDEX IF NOT EXISTS idx_tasks_user ON tasks(user_id);
`);

module.exports = db;
