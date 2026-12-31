import { create } from 'zustand';
import i18n, { detectLanguage } from '@/i18n';
import { resetDb } from '@/db/client';
import {
  addTaskList,
  addTaskListItem,
  addHabit,
  addTodo,
  completeMeeting,
  completeTaskList,
  completeTaskListItem,
  completeTodo,
  createUser,
  getMeta,
  getUser,
  listUsers,
  rescheduleMeeting,
  rescheduleTaskList,
  rescheduleTodo,
  setDayState,
  setMeetingDecision,
  setMeta,
  toggleHabit,
  updateUser,
  upsertMeeting
} from '@/db/repo';
import {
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
} from '@/db/types';
import {
  AlertSoundPickStatus,
  loadAlertSound,
  pickAndStoreAlertSound,
  removeAlertSound,
  startAlertSound,
  stopAlertSound
} from '@/services/alertSound';
import { draftsToMeetings, loadPhoneMeetings } from '@/services/calendar';
import { prepareNotifications } from '@/services/notify';
import { computeStats, Stats } from '@/services/stats';
import { atDateTime, dayKey } from '@/lib/time';
import { loadUserData } from '@/store/hydrate';

type SessionState = {
  ready: boolean;
  hydrating: boolean;
  user: User | null;
  users: User[];
  todos: Todo[];
  meetings: Meeting[];
  habits: Habit[];
  lists: TaskList[];
  listItems: TaskListItem[];
  archive: ArchiveEntry[];
  day: DayState;
  waterSnoozeUntil: string | null;
  stats: Stats;
  boot: () => Promise<void>;
  resetForTests: () => Promise<void>;
  register: (name: string, language: User['language']) => Promise<void>;
  switchUser: (id: string) => Promise<void>;
  addUser: (name: string) => Promise<void>;
  setLanguage: (language: User['language']) => Promise<void>;
  setTheme: (theme: ThemeName) => Promise<void>;
  setWaterStart: (time: string) => Promise<void>;
  chooseAlertSound: () => Promise<AlertSoundPickStatus>;
  clearAlertSound: () => Promise<void>;
  previewAlertSound: () => Promise<void>;
  createTodo: (title: string, date?: string, time?: string) => Promise<void>;
  markTodoDone: (id: string) => Promise<void>;
  moveTodo: (id: string, date: string, time: string) => Promise<void>;
  createList: (title: string, date?: string, time?: string) => Promise<void>;
  addListItem: (listId: string, title: string) => Promise<void>;
  markListItemDone: (id: string) => Promise<void>;
  markListDone: (id: string) => Promise<void>;
  moveList: (id: string, date: string, time: string) => Promise<void>;
  loadCalendars: () => Promise<void>;
  decideMeeting: (id: string, decision: MeetingDecision) => Promise<void>;
  markMeetingDone: (id: string) => Promise<void>;
  moveMeeting: (id: string, date: string, time: string) => Promise<void>;
  createHabit: (title: string) => Promise<void>;
  markHabit: (id: string) => Promise<void>;
  addWater: () => Promise<void>;
  postponeWater: () => Promise<void>;
  bumpFocus: () => Promise<void>;
  refresh: () => Promise<void>;
};

const emptyStats: Stats = { day: 0, todos: 0, habits: 0, water: 0, plan: 0, focus: 0 };
const emptyDay: DayState = { water: 0, focus: 0 };

function scheduleAt(date?: string, time?: string): string | null {
  if (!time) return null;
  return atDateTime(date || dayKey(), time);
}

function withStats(slice: Pick<SessionState, 'todos' | 'habits' | 'meetings' | 'listItems' | 'day'>): Stats {
  return computeStats(slice.todos, slice.habits, slice.meetings, slice.listItems, slice.day.water, slice.day.focus);
}

export const useSession = create<SessionState>((set, get) => ({
  ready: false,
  hydrating: false,
  user: null,
  users: [],
  todos: [],
  meetings: [],
  habits: [],
  lists: [],
  listItems: [],
  archive: [],
  day: emptyDay,
  waterSnoozeUntil: null,
  stats: emptyStats,

  boot: async () => {
    void prepareNotifications();
    const activeId = await getMeta('activeUserId');
    const user = activeId ? await getUser(activeId) : null;
    if (!user) {
      await i18n.changeLanguage(detectLanguage());
      set({ ready: true, hydrating: false, user: null, users: await listUsers(), waterSnoozeUntil: null });
      return;
    }
    set({ ready: true, hydrating: false, ...(await loadUserData(user)) });
    void get().loadCalendars();
  },

  resetForTests: async () => {
    stopAlertSound();
    await resetDb();
    await i18n.changeLanguage(detectLanguage());
    set({
      ready: true,
      hydrating: false,
      user: null,
      users: [],
      todos: [],
      meetings: [],
      habits: [],
      lists: [],
      listItems: [],
      archive: [],
      day: emptyDay,
      waterSnoozeUntil: null,
      stats: emptyStats
    });
  },

  refresh: async () => {
    const user = get().user;
    if (!user) return;
    set(await loadUserData(user));
  },

  register: async (name, language) => {
    const user = await createUser(name.trim() || 'Raffy', language, 'halo');
    set({ ready: true, hydrating: false, ...(await loadUserData(user)) });
    void get().loadCalendars();
  },

  switchUser: async (id) => {
    const user = await getUser(id);
    if (!user) return;
    set({ hydrating: true });
    await setMeta('activeUserId', id);
    set({ hydrating: false, ...(await loadUserData(user)) });
    void get().loadCalendars();
  },

  addUser: async (name) => {
    const current = get().user;
    set({ hydrating: true });
    const user = await createUser(name.trim() || 'User', current?.language ?? detectLanguage(), 'halo');
    set({ hydrating: false, ...(await loadUserData(user)) });
    void get().loadCalendars();
  },

  setLanguage: async (language) => {
    const user = get().user;
    if (!user) return;
    const next = { ...user, language };
    await updateUser(next);
    await i18n.changeLanguage(language);
    set({ user: next });
  },

  setTheme: async (theme) => {
    const user = get().user;
    if (!user) return;
    const next = { ...user, theme };
    await updateUser(next);
    set({ user: next });
  },

  setWaterStart: async (time) => {
    const user = get().user;
    if (!user || !time) return;
    const next = { ...user, waterStartTime: time };
    await updateUser(next);
    await setMeta(`waterSnooze:${user.id}:${dayKey()}`, '');
    set({ user: next, waterSnoozeUntil: null });
  },

  chooseAlertSound: async () => {
    const user = get().user;
    if (!user) return 'failed';
    const result = await pickAndStoreAlertSound(user.id);
    if (result.status !== 'saved') return result.status;
    set({ user: { ...user, alertSoundName: result.name, alertSoundUri: result.uri } });
    return 'saved';
  },

  clearAlertSound: async () => {
    const user = get().user;
    if (!user) return;
    stopAlertSound();
    await removeAlertSound(user.id);
    set({ user: { ...user, alertSoundName: null, alertSoundUri: null } });
  },

  previewAlertSound: async () => {
    const user = get().user;
    const sound = user?.alertSoundUri ? { uri: user.alertSoundUri } : user ? await loadAlertSound(user.id) : null;
    if (!sound?.uri) return;
    await startAlertSound(sound.uri, false);
  },

  createTodo: async (title, date, time) => {
    const user = get().user;
    if (!user || !title.trim()) return;
    const todo = await addTodo(user.id, title.trim(), scheduleAt(date, time));
    const todos = [todo, ...get().todos];
    set({ todos, stats: withStats({ ...get(), todos }) });
    void get().refresh();
  },

  markTodoDone: async (id) => {
    const todo = get().todos.find((item) => item.id === id);
    if (!todo || todo.status === 'done') return;
    const completedAt = new Date().toISOString();
    const todos = get().todos.map((item) =>
      item.id === id ? { ...item, status: 'done' as const, completedAt } : item
    );
    set({ todos, stats: withStats({ ...get(), todos }) });
    await completeTodo(todo);
    void get().refresh();
  },

  moveTodo: async (id, date, time) => {
    const todo = get().todos.find((item) => item.id === id);
    if (!todo) return;
    const scheduledAt = atDateTime(date, time);
    const todos = get().todos.map((item) =>
      item.id === id ? { ...item, scheduledAt, status: 'pending' as const, completedAt: null } : item
    );
    set({ todos, stats: withStats({ ...get(), todos }) });
    await rescheduleTodo(todo, scheduledAt);
    void get().refresh();
  },

  createList: async (title, date, time) => {
    const user = get().user;
    if (!user || !title.trim()) return;
    const list = await addTaskList(user.id, title.trim(), scheduleAt(date, time));
    set({ lists: [list, ...get().lists] });
    void get().refresh();
  },

  addListItem: async (listId, title) => {
    const list = get().lists.find((item) => item.id === listId);
    if (!list || !title.trim()) return;
    const position =
      get()
        .listItems.filter((item) => item.listId === listId)
        .reduce((max, item) => Math.max(max, item.position), 0) + 1;
    const item = await addTaskListItem(list, title.trim(), position);
    const listItems = [...get().listItems, item];
    set({ listItems, stats: withStats({ ...get(), listItems }) });
    void get().refresh();
  },

  markListItemDone: async (id) => {
    const item = get().listItems.find((entry) => entry.id === id);
    const list = item ? get().lists.find((entry) => entry.id === item.listId) : undefined;
    if (!item || !list || item.status === 'done') return;
    const completedAt = new Date().toISOString();
    const listItems = get().listItems.map((entry) =>
      entry.id === id ? { ...entry, status: 'done' as const, completedAt } : entry
    );
    set({ listItems, stats: withStats({ ...get(), listItems }) });
    await completeTaskListItem(item, list.title);
    void get().refresh();
  },

  markListDone: async (id) => {
    const list = get().lists.find((item) => item.id === id);
    if (!list) return;
    const pendingItems = get().listItems;
    const completedAt = new Date().toISOString();
    const listItems = pendingItems.map((entry) =>
      entry.listId === id && entry.status !== 'done' ? { ...entry, status: 'done' as const, completedAt } : entry
    );
    set({ listItems, stats: withStats({ ...get(), listItems }) });
    await completeTaskList(list, pendingItems);
    void get().refresh();
  },

  moveList: async (id, date, time) => {
    const list = get().lists.find((item) => item.id === id);
    if (!list) return;
    const scheduledAt = atDateTime(date, time);
    const lists = get().lists.map((item) => (item.id === id ? { ...item, scheduledAt } : item));
    set({ lists });
    await rescheduleTaskList(list, scheduledAt);
    void get().refresh();
  },

  loadCalendars: async () => {
    const user = get().user;
    if (!user) return;
    const drafts = await loadPhoneMeetings();
    const meetings = draftsToMeetings(user.id, drafts, get().meetings);
    for (const meeting of meetings) await upsertMeeting(meeting);
    await get().refresh();
  },

  decideMeeting: async (id, decision) => {
    const meeting = get().meetings.find((item) => item.id === id);
    if (!meeting) return;
    const meetings = get().meetings.map((item) => (item.id === id ? { ...item, decision } : item));
    set({ meetings, stats: withStats({ ...get(), meetings }) });
    await setMeetingDecision(meeting, decision);
    void get().refresh();
  },

  markMeetingDone: async (id) => {
    const meeting = get().meetings.find((item) => item.id === id);
    if (!meeting || meeting.status === 'done') return;
    const completedAt = new Date().toISOString();
    const meetings = get().meetings.map((item) =>
      item.id === id ? { ...item, status: 'done' as const, completedAt } : item
    );
    set({ meetings, stats: withStats({ ...get(), meetings }) });
    await completeMeeting(meeting);
    void get().refresh();
  },

  moveMeeting: async (id, date, time) => {
    const meeting = get().meetings.find((item) => item.id === id);
    if (!meeting) return;
    const scheduledAt = atDateTime(date, time);
    const meetings = get().meetings.map((item) =>
      item.id === id ? { ...item, scheduledAt, status: 'pending' as const, completedAt: null } : item
    );
    set({ meetings, stats: withStats({ ...get(), meetings }) });
    await rescheduleMeeting(meeting, scheduledAt);
    void get().refresh();
  },

  createHabit: async (title) => {
    const user = get().user;
    if (!user || !title.trim()) return;
    const habit = await addHabit(user.id, title.trim());
    const habits = [...get().habits, habit].sort((a, b) => a.title.localeCompare(b.title));
    set({ habits, stats: withStats({ ...get(), habits }) });
    void get().refresh();
  },

  markHabit: async (id) => {
    const habit = get().habits.find((item) => item.id === id);
    if (!habit) return;
    const doneToday = !habit.doneToday;
    const habits = get().habits.map((item) =>
      item.id === id
        ? {
            ...item,
            doneToday,
            streak: doneToday ? item.streak + 1 : item.streak,
            completedAt: doneToday ? new Date().toISOString() : null
          }
        : item
    );
    set({ habits, stats: withStats({ ...get(), habits }) });
    await toggleHabit(habit);
    void get().refresh();
  },

  addWater: async () => {
    const user = get().user;
    if (!user) return;
    const day = { ...get().day, water: Math.min(8, get().day.water + 1) };
    set({ day, stats: withStats({ ...get(), day }) });
    await setDayState(user.id, day);
    void get().refresh();
  },

  postponeWater: async () => {
    const user = get().user;
    if (!user) return;
    const until = new Date(Date.now() + 30 * 60000).toISOString();
    await setMeta(`waterSnooze:${user.id}:${dayKey()}`, until);
    set({ waterSnoozeUntil: until });
  },

  bumpFocus: async () => {
    const user = get().user;
    if (!user) return;
    const day = { ...get().day, focus: Math.min(100, get().day.focus + 10) };
    set({ day, stats: withStats({ ...get(), day }) });
    await setDayState(user.id, day);
    void get().refresh();
  }
}));
