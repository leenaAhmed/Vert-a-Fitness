import { createClient, type InStatement, type Row } from '@libsql/client'
import { env } from '../config/env.js'

export const db = createClient({ url: env.databaseUrl, authToken: env.databaseAuthToken })

// Child rows are deleted explicitly in the repositories (inside db.batch
// transactions) rather than relying on ON DELETE CASCADE, so correctness does
// not depend on the foreign_keys pragma being on for every connection.
const schema = `
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  gender        TEXT,
  height_cm     REAL,
  weight_kg     REAL,
  goal          TEXT,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS weight_logs (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id   TEXT NOT NULL REFERENCES users(id),
  weight_kg REAL NOT NULL,
  logged_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_weight_logs_user ON weight_logs(user_id, logged_at);

CREATE TABLE IF NOT EXISTS programs (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id),
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  goal        TEXT,
  template_id TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_programs_user ON programs(user_id);

CREATE TABLE IF NOT EXISTS program_days (
  id         TEXT PRIMARY KEY,
  program_id TEXT NOT NULL REFERENCES programs(id),
  position   INTEGER NOT NULL,
  name       TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_program_days_program ON program_days(program_id);

CREATE TABLE IF NOT EXISTS program_exercises (
  id          TEXT PRIMARY KEY,
  day_id      TEXT NOT NULL REFERENCES program_days(id),
  position    INTEGER NOT NULL,
  exercise_id TEXT NOT NULL,
  notes       TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_program_exercises_day ON program_exercises(day_id);

CREATE TABLE IF NOT EXISTS workouts (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id),
  program_id   TEXT,
  program_name TEXT NOT NULL,
  day_name     TEXT NOT NULL,
  started_at   TEXT NOT NULL,
  finished_at  TEXT NOT NULL,
  exercise_ids TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workouts_user ON workouts(user_id, finished_at);

CREATE TABLE IF NOT EXISTS workout_sets (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  workout_id   TEXT NOT NULL REFERENCES workouts(id),
  user_id      TEXT NOT NULL REFERENCES users(id),
  exercise_id  TEXT NOT NULL,
  position     INTEGER NOT NULL,
  weight_kg    REAL NOT NULL,
  reps         INTEGER NOT NULL,
  performed_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workout_sets_workout ON workout_sets(workout_id);
CREATE INDEX IF NOT EXISTS idx_workout_sets_user_exercise ON workout_sets(user_id, exercise_id, performed_at);

CREATE TABLE IF NOT EXISTS workout_notes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  workout_id  TEXT NOT NULL REFERENCES workouts(id),
  user_id     TEXT NOT NULL REFERENCES users(id),
  exercise_id TEXT NOT NULL,
  note        TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workout_notes_user_exercise ON workout_notes(user_id, exercise_id, created_at);
`

export async function initDb() {
  await db.executeMultiple(schema)
}

export async function all<T>(stmt: InStatement, map: (row: Row) => T): Promise<T[]> {
  const result = await db.execute(stmt)
  return result.rows.map(map)
}

export async function first<T>(stmt: InStatement, map: (row: Row) => T): Promise<T | null> {
  const result = await db.execute(stmt)
  return result.rows.length ? map(result.rows[0]) : null
}

export const now = () => new Date().toISOString()
