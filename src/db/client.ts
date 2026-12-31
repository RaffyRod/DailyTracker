import * as SQLite from 'expo-sqlite';

let database: SQLite.SQLiteDatabase | null = null;

const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  language TEXT NOT NULL,
  theme TEXT NOT NULL,
  created_at TEXT NOT NULL,
  water_start_time TEXT
);
CREATE TABLE IF NOT EXISTS todos (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  scheduled_at TEXT,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS meetings (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  source TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  decision TEXT NOT NULL,
  status TEXT NOT NULL,
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  streak INTEGER NOT NULL,
  done_today INTEGER NOT NULL,
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS day_state (
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,
  water INTEGER NOT NULL,
  focus INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS task_lists (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  scheduled_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS task_list_items (
  id TEXT PRIMARY KEY NOT NULL,
  list_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  position INTEGER NOT NULL,
  status TEXT NOT NULL,
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS alert_sounds (
  user_id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  uri TEXT,
  payload TEXT
);
CREATE TABLE IF NOT EXISTS archive (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  scheduled_at TEXT,
  completed_at TEXT NOT NULL,
  previous_scheduled_at TEXT
);
`;

/** Opens the local SQLite database and creates tables if needed. */
export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (database) return database;
  database = await SQLite.openDatabaseAsync('dailytracker.db');
  await database.execAsync(SCHEMA);
  const columns = await database.getAllAsync<{ name: string }>('PRAGMA table_info(users)');
  if (!columns.some((column) => column.name === 'water_start_time')) {
    await database.execAsync('ALTER TABLE users ADD COLUMN water_start_time TEXT');
  }
  return database;
}

/** Drops all user data. Used by tests and a fresh start. */
export async function resetDb(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    DELETE FROM archive;
    DELETE FROM alert_sounds;
    DELETE FROM task_list_items;
    DELETE FROM task_lists;
    DELETE FROM day_state;
    DELETE FROM habits;
    DELETE FROM meetings;
    DELETE FROM todos;
    DELETE FROM users;
    DELETE FROM meta;
  `);
}
