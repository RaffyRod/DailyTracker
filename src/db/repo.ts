import { getDb } from './client';
import {
  AlertSoundRecord,
  ArchiveEntry,
  DayState,
  Habit,
  Meeting,
  MeetingDecision,
  TaskList,
  TaskListItem,
  ThemeName,
  Todo,
  User
} from './types';
import { dayKey, uid } from '@/lib/time';
import { isThemeName } from '@/theme/palettes';

const DEFAULT_HABIT_TITLES = ['Estirar 10 min', 'Leer 20 páginas', 'Creatina', 'Caminar'];

function mapUser(row: Record<string, string | null>): User {
  return {
    id: String(row.id),
    name: String(row.name),
    language: row.language as User['language'],
    theme: isThemeName(row.theme) ? row.theme : 'halo',
    createdAt: String(row.created_at),
    alertSoundName: null,
    alertSoundUri: null,
    waterStartTime: row.water_start_time ?? null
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
    createdAt: new Date().toISOString(),
    alertSoundName: null,
    alertSoundUri: null,
    waterStartTime: null
  };
  await db.runAsync(
    'INSERT INTO users (id, name, language, theme, created_at, water_start_time) VALUES (?, ?, ?, ?, ?, ?)',
    user.id,
    user.name,
    user.language,
    user.theme,
    user.createdAt,
    user.waterStartTime
  );
  await setMeta(`clearedDefaultHabits:${user.id}`, '1');
  await setMeta('activeUserId', user.id);
  return user;
}

export async function getAlertSound(userId: string): Promise<AlertSoundRecord | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Record<string, string | null>>(
    'SELECT user_id, name, mime, uri, payload FROM alert_sounds WHERE user_id = ?',
    userId
  );
  if (!row) return null;
  return {
    userId: String(row.user_id),
    name: String(row.name),
    mime: String(row.mime),
    uri: row.uri,
    payload: row.payload
  };
}

export async function saveAlertSound(record: AlertSoundRecord): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO alert_sounds (user_id, name, mime, uri, payload) VALUES (?, ?, ?, ?, ?)',
    record.userId,
    record.name,
    record.mime,
    record.uri,
    record.payload
  );
}

export async function clearAlertSoundRecord(userId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM alert_sounds WHERE user_id = ?', userId);
}

export async function updateUser(user: User): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE users SET name = ?, language = ?, theme = ?, water_start_time = ? WHERE id = ?',
    user.name,
    user.language,
    user.theme,
    user.waterStartTime,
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

/** Removes the old starter habits once, so each user keeps only the habits they add. */
export async function dropSeededHabits(userId: string): Promise<void> {
  const flag = `clearedDefaultHabits:${userId}`;
  if (await getMeta(flag)) return;
  const db = await getDb();
  for (const title of DEFAULT_HABIT_TITLES) {
    await db.runAsync('DELETE FROM habits WHERE user_id = ? AND title = ?', userId, title);
  }
  await setMeta(flag, '1');
}

export async function addHabit(userId: string, title: string): Promise<Habit> {
  const db = await getDb();
  const habit: Habit = {
    id: uid('habit'),
    userId,
    title,
    streak: 0,
    doneToday: false,
    completedAt: null
  };
  await db.runAsync(
    'INSERT INTO habits (id, user_id, title, streak, done_today, completed_at) VALUES (?, ?, ?, ?, 0, NULL)',
    habit.id,
    habit.userId,
    habit.title,
    habit.streak
  );
  return habit;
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

function mapTaskList(row: Record<string, string | null>): TaskList {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    scheduledAt: row.scheduled_at,
    createdAt: String(row.created_at)
  };
}

function mapTaskListItem(row: Record<string, string | number | null>): TaskListItem {
  return {
    id: String(row.id),
    listId: String(row.list_id),
    userId: String(row.user_id),
    title: String(row.title),
    position: Number(row.position),
    status: row.status as TaskListItem['status'],
    completedAt: row.completed_at ? String(row.completed_at) : null
  };
}

export async function listTaskLists(userId: string): Promise<TaskList[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string | null>>(
    'SELECT * FROM task_lists WHERE user_id = ? ORDER BY created_at DESC',
    userId
  );
  return rows.map(mapTaskList);
}

export async function listTaskListItems(userId: string): Promise<TaskListItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string | number | null>>(
    'SELECT * FROM task_list_items WHERE user_id = ? ORDER BY position',
    userId
  );
  return rows.map(mapTaskListItem);
}

export async function addTaskList(userId: string, title: string, scheduledAt: string | null): Promise<TaskList> {
  const db = await getDb();
  const list: TaskList = {
    id: uid('list'),
    userId,
    title,
    scheduledAt,
    createdAt: new Date().toISOString()
  };
  await db.runAsync(
    'INSERT INTO task_lists (id, user_id, title, scheduled_at, created_at) VALUES (?, ?, ?, ?, ?)',
    list.id,
    list.userId,
    list.title,
    list.scheduledAt,
    list.createdAt
  );
  return list;
}

export async function addTaskListItem(list: TaskList, title: string, position: number): Promise<TaskListItem> {
  const db = await getDb();
  const item: TaskListItem = {
    id: uid('item'),
    listId: list.id,
    userId: list.userId,
    title,
    position,
    status: 'pending',
    completedAt: null
  };
  await db.runAsync(
    'INSERT INTO task_list_items (id, list_id, user_id, title, position, status, completed_at) VALUES (?, ?, ?, ?, ?, ?, NULL)',
    item.id,
    item.listId,
    item.userId,
    item.title,
    item.position,
    item.status
  );
  return item;
}

export async function completeTaskListItem(item: TaskListItem, listTitle: string): Promise<void> {
  const db = await getDb();
  const completedAt = new Date().toISOString();
  await db.runAsync(
    'UPDATE task_list_items SET status = ?, completed_at = ? WHERE id = ?',
    'done',
    completedAt,
    item.id
  );
  await addArchive(item.userId, 'list', `${listTitle}: ${item.position}. ${item.title}`, null, completedAt, null);
}

export async function completeTaskList(list: TaskList, items: TaskListItem[]): Promise<void> {
  const pending = items.filter((item) => item.listId === list.id && item.status === 'pending');
  for (const item of pending) await completeTaskListItem(item, list.title);
}

export async function rescheduleTaskList(list: TaskList, scheduledAt: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE task_lists SET scheduled_at = ? WHERE id = ?', scheduledAt, list.id);
  await addArchive(list.userId, 'reschedule', list.title, scheduledAt, new Date().toISOString(), list.scheduledAt);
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
