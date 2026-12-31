import { ArchiveEntry, Habit, Meeting, TaskList, TaskListItem, Todo } from '@/db/types';
import { clock, formatClock } from '@/lib/time';

export type DayLine = {
  id: string;
  title: string;
  meta: string;
  time: string;
  done: boolean;
};

export type DaySnapshot = {
  meetings: DayLine[];
  todos: DayLine[];
  lists: DayLine[];
  habits: DayLine[];
};

export type LogLine = DayLine & {
  state: 'done' | 'pending' | 'skipped' | 'now';
};

function byTime(a: DayLine, b: DayLine): number {
  if (!a.time && !b.time) return a.title.localeCompare(b.title);
  if (!a.time) return 1;
  if (!b.time) return -1;
  return a.time.localeCompare(b.time) || a.title.localeCompare(b.title);
}

/** Collects every meeting, task, list and habit that belongs to the current day. */
export function buildDaySnapshot(
  meetings: Meeting[],
  todos: Todo[],
  lists: TaskList[],
  listItems: TaskListItem[],
  habits: Habit[],
  labels: { pending: string; taken: string; skipped: string; todos: string; lists: string; habits: string }
): DaySnapshot {
  return {
    meetings: meetings
      .map((item) => ({
        id: item.id,
        title: item.title,
        time: formatClock(item.scheduledAt),
        done: item.status === 'done' || item.decision === 'skipped',
        meta: `${formatClock(item.scheduledAt)} · ${item.source} · ${
          item.decision === 'taken' ? labels.taken : item.decision === 'skipped' ? labels.skipped : labels.pending
        }`
      }))
      .sort(byTime),
    todos: todos
      .map((item) => ({
        id: item.id,
        title: item.title,
        time: formatClock(item.scheduledAt),
        done: item.status === 'done',
        meta: item.scheduledAt ? `${formatClock(item.scheduledAt)} · ${labels.todos}` : labels.todos
      }))
      .sort(byTime),
    lists: lists
      .map((list) => {
        const items = listItems.filter((item) => item.listId === list.id);
        const done = items.length > 0 && items.every((item) => item.status === 'done');
        return {
          id: list.id,
          title: list.title,
          time: formatClock(list.scheduledAt),
          done,
          meta: list.scheduledAt ? `${formatClock(list.scheduledAt)} · ${labels.lists}` : labels.lists
        };
      })
      .sort(byTime),
    habits: habits.map((habit) => ({
      id: habit.id,
      title: habit.title,
      time: '',
      done: habit.doneToday,
      meta: labels.habits
    }))
  };
}

/** Builds a chronological log of what is done and what is still going today. */
export function buildVitacora(
  snapshot: DaySnapshot,
  archive: ArchiveEntry[],
  nowLabel: string,
  doneLabel: string,
  pendingLabel: string
): LogLine[] {
  const now = clock();
  const fromDay: LogLine[] = [...snapshot.meetings, ...snapshot.todos, ...snapshot.lists, ...snapshot.habits].map(
    (line) => ({
      ...line,
      state: line.done ? 'done' : line.time && line.time <= now ? 'now' : 'pending',
      meta:
        line.meta.includes(doneLabel) || line.meta.includes(pendingLabel)
          ? line.meta
          : `${line.meta} · ${line.done ? doneLabel : pendingLabel}`
    })
  );
  const fromArchive: LogLine[] = archive.map((entry) => ({
    id: `log-${entry.id}`,
    title: entry.title,
    time: formatClock(entry.completedAt),
    done: true,
    state: 'done',
    meta: `${formatClock(entry.completedAt)} · ${doneLabel}`
  }));
  const seen = new Set(fromDay.map((line) => `${line.title}|${line.time}`));
  const extra = fromArchive.filter((line) => !seen.has(`${line.title}|${line.time}`));
  const lines = [...fromDay, ...extra].sort(byTime);
  const timed = lines.filter((line) => line.time);
  const untimed = lines.filter((line) => !line.time);
  const marker: LogLine = {
    id: 'now-marker',
    title: nowLabel,
    meta: now,
    time: now,
    done: false,
    state: 'now'
  };
  const index = timed.findIndex((line) => line.time > now);
  const ordered = index === -1 ? [...timed, marker] : [...timed.slice(0, index), marker, ...timed.slice(index)];
  return [...ordered, ...untimed];
}
