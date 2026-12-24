-- Cloudflare D1 schema for AI Engineering Lab V3 progress synchronization
-- Authoritative single source of truth for private progress, revisions, sessions, and GitHub log sync.

CREATE TABLE IF NOT EXISTS progress_state (
  learner_id TEXT PRIMARY KEY,
  schema_version INTEGER NOT NULL DEFAULT 1,
  revision INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  last_github_sync_rev INTEGER NOT NULL DEFAULT -1,
  last_github_sync_sha TEXT,
  last_github_sync_at TEXT,
  last_github_sync_error TEXT
);

CREATE TABLE IF NOT EXISTS progress_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  learner_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  actor TEXT NOT NULL,
  source TEXT NOT NULL,
  summary TEXT NOT NULL,
  state_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(learner_id, revision)
);

CREATE INDEX IF NOT EXISTS idx_revisions_learner_rev
  ON progress_revisions (learner_id, revision DESC);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  learner_id TEXT NOT NULL,
  github_login TEXT NOT NULL,
  device_label TEXT NOT NULL DEFAULT 'browser',
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_used_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE TABLE IF NOT EXISTS oauth_states (
  state_nonce TEXT PRIMARY KEY,
  return_to TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_tickets (
  ticket_hash TEXT PRIMARY KEY,
  session_token TEXT NOT NULL,
  learner_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT
);

CREATE TABLE IF NOT EXISTS github_sync_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  learner_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  status TEXT NOT NULL,
  commit_sha TEXT,
  message TEXT,
  created_at TEXT NOT NULL
);
