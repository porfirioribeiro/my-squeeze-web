CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE auth_sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE schedules (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  times TEXT NOT NULL DEFAULT '["08:00","14:00","20:00"]',
  squeeze_seconds INTEGER NOT NULL DEFAULT 5,
  relax_seconds INTEGER NOT NULL DEFAULT 5,
  reps INTEGER NOT NULL DEFAULT 10,
  sets INTEGER NOT NULL DEFAULT 3,
  rest_seconds INTEGER NOT NULL DEFAULT 30,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE exercise_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  duration_seconds INTEGER NOT NULL,
  reps_done INTEGER NOT NULL,
  sets_done INTEGER NOT NULL,
  squeeze_seconds INTEGER NOT NULL,
  relax_seconds INTEGER NOT NULL
);

CREATE INDEX idx_exercise_logs_user_time ON exercise_logs(user_id, started_at);
CREATE INDEX idx_auth_sessions_user ON auth_sessions(user_id);
