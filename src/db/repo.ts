import { getDb } from './client';
import { ArchiveEntry, DayState, Habit, Meeting, MeetingDecision, ThemeName, Todo, User } from './types';
import { dayKey, uid } from '@/lib/time';

const HABIT_SEED = [
  ['Estirar 10 min', 12],
  ['Leer 20 páginas', 5],
  ['Creatina', 21],
  ['Caminar', 3]
] as const;

function mapUser(row: Record<string, string>): User {
  return {
    id: row.id,
    name: row.name,
    language: row.language as User['language'],
    theme: row.theme as ThemeName,
    createdAt: row.created_at
  };
}

function mapTodo(row: Record<string, string | null>): Todo {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    scheduledAt: row.scheduled_at,
    status: row.status as Todo['status'],
    createdAt: String(row.created_at),
    completedAt: row.completed_at
  };
}

function mapMeeting(row: Record<string, string | null>): Meeting {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    source: String(row.source),
    scheduledAt: String(row.scheduled_at),
    decision: row.decision as MeetingDecision,
    status: row.status as Meeting['status'],
    completedAt: row.completed_at
  };
}

function mapHabit(row: Record<string, string | number | null>): Habit {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    streak: Number(row.streak),
    doneToday: Number(row.done_today) === 1,
    completedAt: row.completed_at ? String(row.completed_at) : null
  };
}

function mapArchive(row: Record<string, string | null>): ArchiveEntry {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    day: String(row.day),
    kind: String(row.kind),
    title: String(row.title),
    scheduledAt: row.scheduled_at,
    completedAt: String(row.completed_at),
    previousScheduledAt: row.previous_scheduled_at
  };
}

export async function getMeta(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', key);
  return row?.value ?? null;
}

export async function setMeta(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', key, value);
}

export async function listUsers(): Promise<User[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string>>('SELECT * FROM users ORDER BY created_at');
  return rows.map(mapUser);
}

export async function getUser(id: string): Promise<User | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Record<string, string>>('SELECT * FROM users WHERE id = ?', id);
  return row ? mapUser(row) : null;
}

export async function createUser(name: string, language: User['language'], theme: ThemeName = 'halo'): Promise<User> {
  const db = await getDb();
  const user: User = {
    id: uid('user'),
    name,
    language,
    theme,
    createdAt: new Date().toISOString()
  };
  await db.runAsync(
    'INSERT INTO users (id, name, language, theme, created_at) VALUES (?, ?, ?, ?, ?)',
    user.id,
    user.name,
    user.language,
    user.theme,
    user.createdAt
  );
  for (const [title, streak] of HABIT_SEED) {
    await db.runAsync(
      'INSERT INTO habits (id, user_id, title, streak, done_today, completed_at) VALUES (?, ?, ?, ?, 0, NULL)',
      uid('habit'),
      user.id,
      title,
      streak
    );
  }
  await setMeta('activeUserId', user.id);
  return user;
}

export async function updateUser(user: User): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE users SET name = ?, language = ?, theme = ? WHERE id = ?',
    user.name,
    user.language,
    user.theme,
    user.id
  );
}

export async function listTodos(userId: string): Promise<Todo[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string | null>>(
    'SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC',
    userId
  );
  return rows.map(mapTodo);
}

export async function addTodo(userId: string, title: string, scheduledAt: string | null): Promise<Todo> {
  const db = await getDb();
  const todo: Todo = {
    id: uid('todo'),
    userId,
    title,
    scheduledAt,
    status: 'pending',
    createdAt: new Date().toISOString(),
    completedAt: null
  };
  await db.runAsync(
    'INSERT INTO todos (id, user_id, title, scheduled_at, status, created_at, completed_at) VALUES (?, ?, ?, ?, ?, ?, NULL)',
    todo.id,
    todo.userId,
    todo.title,
    todo.scheduledAt,
    todo.status,
    todo.createdAt
  );
  return todo;
}

export async function completeTodo(todo: Todo): Promise<void> {
  const db = await getDb();
  const completedAt = new Date().toISOString();
  await db.runAsync('UPDATE todos SET status = ?, completed_at = ? WHERE id = ?', 'done', completedAt, todo.id);
  await addArchive(todo.userId, 'todo', todo.title, todo.scheduledAt, completedAt, null);
}

export async function rescheduleTodo(todo: Todo, scheduledAt: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE todos SET scheduled_at = ?, status = ?, completed_at = NULL WHERE id = ?',
    scheduledAt,
    'pending',
    todo.id
  );
  await addArchive(todo.userId, 'reschedule', todo.title, scheduledAt, new Date().toISOString(), todo.scheduledAt);
}

export async function listMeetings(userId: string): Promise<Meeting[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string | null>>(
    'SELECT * FROM meetings WHERE user_id = ? ORDER BY scheduled_at',
    userId
  );
  return rows.map(mapMeeting);
}

export async function upsertMeeting(meeting: Meeting): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO meetings
      (id, user_id, title, source, scheduled_at, decision, status, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    meeting.id,
    meeting.userId,
    meeting.title,
    meeting.source,
    meeting.scheduledAt,
    meeting.decision,
    meeting.status,
    meeting.completedAt
  );
}

export async function setMeetingDecision(meeting: Meeting, decision: MeetingDecision): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE meetings SET decision = ? WHERE id = ?', decision, meeting.id);
}

export async function completeMeeting(meeting: Meeting): Promise<void> {
  const db = await getDb();
  const completedAt = new Date().toISOString();
  await db.runAsync('UPDATE meetings SET status = ?, completed_at = ? WHERE id = ?', 'done', completedAt, meeting.id);
  await addArchive(meeting.userId, 'meeting', meeting.title, meeting.scheduledAt, completedAt, null);
}

export async function rescheduleMeeting(meeting: Meeting, scheduledAt: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE meetings SET scheduled_at = ?, status = ?, completed_at = NULL WHERE id = ?',
    scheduledAt,
    'pending',
    meeting.id
  );
  await addArchive(
    meeting.userId,
    'reschedule',
    meeting.title,
    scheduledAt,
    new Date().toISOString(),
    meeting.scheduledAt
  );
}

export async function listHabits(userId: string): Promise<Habit[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string | number | null>>(
    'SELECT * FROM habits WHERE user_id = ? ORDER BY title',
    userId
  );
  return rows.map(mapHabit);
}

export async function toggleHabit(habit: Habit): Promise<void> {
  const db = await getDb();
  if (habit.doneToday) {
    await db.runAsync('UPDATE habits SET done_today = 0, completed_at = NULL WHERE id = ?', habit.id);
    return;
  }
  const completedAt = new Date().toISOString();
  await db.runAsync(
    'UPDATE habits SET done_today = 1, completed_at = ?, streak = ? WHERE id = ?',
    completedAt,
    habit.streak + 1,
    habit.id
  );
  await addArchive(habit.userId, 'habit', habit.title, null, completedAt, null);
}

export async function getDayState(userId: string, day = dayKey()): Promise<DayState> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ water: number; focus: number }>(
    'SELECT water, focus FROM day_state WHERE user_id = ? AND day = ?',
    userId,
    day
  );
  return row ?? { water: 0, focus: 0 };
}

export async function setDayState(userId: string, state: DayState, day = dayKey()): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO day_state (user_id, day, water, focus) VALUES (?, ?, ?, ?)',
    userId,
    day,
    state.water,
    state.focus
  );
}

export async function listArchive(userId: string, day = dayKey()): Promise<ArchiveEntry[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string | null>>(
    'SELECT * FROM archive WHERE user_id = ? AND day = ? ORDER BY completed_at DESC',
    userId,
    day
  );
  return rows.map(mapArchive);
}

async function addArchive(
  userId: string,
  kind: string,
  title: string,
  scheduledAt: string | null,
  completedAt: string,
  previousScheduledAt: string | null
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO archive (id, user_id, day, kind, title, scheduled_at, completed_at, previous_scheduled_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    uid('arc'),
    userId,
    dayKey(new Date(completedAt)),
    kind,
    title,
    scheduledAt,
    completedAt,
    previousScheduledAt
  );
}
