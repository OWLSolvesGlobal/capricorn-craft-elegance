-- Capricorn Drapery client portal: first database layout.
-- Times are stored as milliseconds since 1970 (UTC). Money as whole cents.

CREATE TABLE organisations (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  kind         TEXT NOT NULL CHECK (kind IN ('client', 'staff', 'test')),
  tracker_name TEXT,                       -- client name as written in the tracker
  created_at   INTEGER NOT NULL
);

CREATE TABLE users (
  id              TEXT PRIMARY KEY,
  org_id          TEXT NOT NULL REFERENCES organisations(id),
  email           TEXT NOT NULL UNIQUE,    -- always stored lower-case
  name            TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('client', 'staff')),
  active          INTEGER NOT NULL DEFAULT 1,
  created_at      INTEGER NOT NULL,
  last_sign_in_at INTEGER
);
CREATE INDEX users_org ON users(org_id);

-- Which parts of the portal each person may use. A missing row means "off".
CREATE TABLE user_permissions (
  user_id TEXT NOT NULL REFERENCES users(id),
  area    TEXT NOT NULL,
  enabled INTEGER NOT NULL,
  PRIMARY KEY (user_id, area)
);

-- Sign-in links. Only a hash of the link is kept.
CREATE TABLE login_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at    INTEGER
);

-- Signed-in sessions. Only a hash of the cookie value is kept.
CREATE TABLE sessions (
  id_hash      TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id),
  created_at   INTEGER NOT NULL,
  expires_at   INTEGER NOT NULL,
  last_seen_at INTEGER,
  revoked_at   INTEGER
);
CREATE INDEX sessions_user ON sessions(user_id);

CREATE TABLE rate_limits (
  key          TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL,
  PRIMARY KEY (key, window_start)
);

-- Every client action, staff action and tracker write.
CREATE TABLE action_log (
  id      TEXT PRIMARY KEY,
  at      INTEGER NOT NULL,
  user_id TEXT,
  org_id  TEXT,
  action  TEXT NOT NULL,
  target  TEXT,
  detail  TEXT,                            -- JSON
  ip      TEXT
);
CREATE INDEX action_log_at ON action_log(at);

-- Every email the portal sends (or would have sent).
CREATE TABLE email_log (
  id         TEXT PRIMARY KEY,
  at         INTEGER NOT NULL,
  to_address TEXT NOT NULL,
  kind       TEXT NOT NULL,                -- sign_in_link, invoice_ready, internal_alert, invitation
  status     TEXT NOT NULL,                -- sent, failed, not_sent_log_mode
  user_id    TEXT,
  error      TEXT
);
CREATE INDEX email_log_at ON email_log(at);

-- Client-visible copy of tracker rows (a cache; the tracker is the truth).
-- Only allow-listed fields are stored here. Filled by the sync in Phase 1.
CREATE TABLE documents (
  id          TEXT PRIMARY KEY,            -- random, never the tracker number
  org_id      TEXT NOT NULL REFERENCES organisations(id),
  kind        TEXT NOT NULL CHECK (kind IN ('quote', 'invoice', 'statement')),
  number      TEXT NOT NULL,               -- exactly as in the tracker
  version     INTEGER NOT NULL DEFAULT 1,
  status      TEXT NOT NULL,
  issued_on   TEXT,                        -- YYYY-MM-DD
  valid_until TEXT,
  total_cents INTEGER,
  currency    TEXT NOT NULL DEFAULT 'BBD',
  pdf_key     TEXT,                        -- object name in the private R2 store
  synced_at   INTEGER NOT NULL
);
CREATE INDEX documents_org ON documents(org_id, kind);

CREATE TABLE sync_state (
  name          TEXT PRIMARY KEY,
  last_ok_at    INTEGER,
  last_error_at INTEGER,
  last_error    TEXT
);
