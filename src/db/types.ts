export type ThemeName =
  | 'halo'
  | 'perla'
  | 'hielo'
  | 'cobre'
  | 'lila'
  | 'marea'
  | 'niebla'
  | 'rosa'
  | 'arena'
  | 'oro'
  | 'bosque'
  | 'grafito'
  | 'nexus';
export type ItemStatus = 'pending' | 'done';
export type MeetingDecision = 'pending' | 'taken' | 'skipped';

export type User = {
  id: string;
  name: string;
  language: 'en' | 'es';
  theme: ThemeName;
  createdAt: string;
  alertSoundName: string | null;
  alertSoundUri: string | null;
  waterStartTime: string | null;
};

export type AlertSoundRecord = {
  userId: string;
  name: string;
  mime: string;
  uri: string | null;
  payload: string | null;
};

export type Todo = {
  id: string;
  userId: string;
  title: string;
  scheduledAt: string | null;
  status: ItemStatus;
  createdAt: string;
  completedAt: string | null;
};

export type Meeting = {
  id: string;
  userId: string;
  title: string;
  source: string;
  scheduledAt: string;
  decision: MeetingDecision;
  status: ItemStatus;
  completedAt: string | null;
};

export type Habit = {
  id: string;
  userId: string;
  title: string;
  streak: number;
  doneToday: boolean;
  completedAt: string | null;
};

export type ArchiveEntry = {
  id: string;
  userId: string;
  day: string;
  kind: string;
  title: string;
  scheduledAt: string | null;
  completedAt: string;
  previousScheduledAt: string | null;
};

export type DayState = {
  water: number;
  focus: number;
};

export type TaskList = {
  id: string;
  userId: string;
  title: string;
  scheduledAt: string | null;
  createdAt: string;
};

export type TaskListItem = {
  id: string;
  listId: string;
  userId: string;
  title: string;
  position: number;
  status: ItemStatus;
  completedAt: string | null;
};
