import { create } from 'zustand';
import i18n, { detectLanguage } from '@/i18n';
import { resetDb } from '@/db/client';
import {
  addTodo,
  completeMeeting,
  completeTodo,
  createUser,
  getMeta,
  getUser,
  listUsers,
  rescheduleMeeting,
  rescheduleTodo,
  setDayState,
  setMeetingDecision,
  setMeta,
  toggleHabit,
  updateUser,
  upsertMeeting
} from '@/db/repo';
import { ArchiveEntry, DayState, Habit, Meeting, MeetingDecision, ThemeName, Todo, User } from '@/db/types';
import { draftsToMeetings, loadPhoneMeetings } from '@/services/calendar';
import { prepareNotifications } from '@/services/notify';
import { Stats } from '@/services/stats';
import { todayAt } from '@/lib/time';
import { loadUserData } from '@/store/hydrate';

type SessionState = {
  ready: boolean;
  user: User | null;
  users: User[];
  todos: Todo[];
  meetings: Meeting[];
  habits: Habit[];
  archive: ArchiveEntry[];
  day: DayState;
  stats: Stats;
  boot: () => Promise<void>;
  resetForTests: () => Promise<void>;
  register: (name: string, language: User['language']) => Promise<void>;
  switchUser: (id: string) => Promise<void>;
  addUser: (name: string) => Promise<void>;
  setLanguage: (language: User['language']) => Promise<void>;
  setTheme: (theme: ThemeName) => Promise<void>;
  createTodo: (title: string, time?: string) => Promise<void>;
  markTodoDone: (id: string) => Promise<void>;
  moveTodo: (id: string, time: string) => Promise<void>;
  loadCalendars: () => Promise<void>;
  decideMeeting: (id: string, decision: MeetingDecision) => Promise<void>;
  markMeetingDone: (id: string) => Promise<void>;
  moveMeeting: (id: string, time: string) => Promise<void>;
  markHabit: (id: string) => Promise<void>;
  addWater: () => Promise<void>;
  bumpFocus: () => Promise<void>;
  refresh: () => Promise<void>;
};

const emptyStats: Stats = { day: 0, todos: 0, habits: 0, water: 0, plan: 0, focus: 0 };
const emptyDay: DayState = { water: 0, focus: 0 };

export const useSession = create<SessionState>((set, get) => ({
  ready: false,
  user: null,
  users: [],
  todos: [],
  meetings: [],
  habits: [],
  archive: [],
  day: emptyDay,
  stats: emptyStats,

  boot: async () => {
    await prepareNotifications();
    const activeId = await getMeta('activeUserId');
    const user = activeId ? await getUser(activeId) : null;
    if (!user) {
      await i18n.changeLanguage(detectLanguage());
      set({ ready: true, user: null, users: await listUsers() });
      return;
    }
    set({ ready: true, ...(await loadUserData(user)) });
  },

  resetForTests: async () => {
    await resetDb();
    await i18n.changeLanguage(detectLanguage());
    set({
      ready: true,
      user: null,
      users: [],
      todos: [],
      meetings: [],
      habits: [],
      archive: [],
      day: emptyDay,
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
    set({ ready: true, ...(await loadUserData(user)) });
  },

  switchUser: async (id) => {
    const user = await getUser(id);
    if (!user) return;
    await setMeta('activeUserId', id);
    set(await loadUserData(user));
  },

  addUser: async (name) => {
    const current = get().user;
    const user = await createUser(name.trim() || 'User', current?.language ?? detectLanguage(), 'halo');
    set(await loadUserData(user));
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

  createTodo: async (title, time) => {
    const user = get().user;
    if (!user || !title.trim()) return;
    await addTodo(user.id, title.trim(), time ? todayAt(time) : null);
    await get().refresh();
  },

  markTodoDone: async (id) => {
    const todo = get().todos.find((item) => item.id === id);
    if (!todo || todo.status === 'done') return;
    await completeTodo(todo);
    await get().refresh();
  },

  moveTodo: async (id, time) => {
    const todo = get().todos.find((item) => item.id === id);
    if (!todo) return;
    await rescheduleTodo(todo, todayAt(time));
    await get().refresh();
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
    await setMeetingDecision(meeting, decision);
    await get().refresh();
  },

  markMeetingDone: async (id) => {
    const meeting = get().meetings.find((item) => item.id === id);
    if (!meeting || meeting.status === 'done') return;
    await completeMeeting(meeting);
    await get().refresh();
  },

  moveMeeting: async (id, time) => {
    const meeting = get().meetings.find((item) => item.id === id);
    if (!meeting) return;
    await rescheduleMeeting(meeting, todayAt(time));
    await get().refresh();
  },

  markHabit: async (id) => {
    const habit = get().habits.find((item) => item.id === id);
    if (!habit) return;
    await toggleHabit(habit);
    await get().refresh();
  },

  addWater: async () => {
    const user = get().user;
    if (!user) return;
    const day = { ...get().day, water: Math.min(8, get().day.water + 1) };
    await setDayState(user.id, day);
    await get().refresh();
  },

  bumpFocus: async () => {
    const user = get().user;
    if (!user) return;
    const day = { ...get().day, focus: Math.min(100, get().day.focus + 10) };
    await setDayState(user.id, day);
    await get().refresh();
  }
}));
