import { Meeting, TaskList, TaskListItem, Todo } from '@/db/types';
import { formatClock, isAlertDue, minutesUntil } from '@/lib/time';
import { isWaterReminderDue } from '@/lib/water';

export type AlertKind = 'todo' | 'meeting' | 'list' | 'water';

export type AlertItem = {
  id: string;
  kind: AlertKind;
  title: string;
  meta: string;
  time: string;
  minutesLeft: number;
};

/** Collects due meetings, tasks and lists that still need the user's attention. */
export function collectDueAlerts(
  todos: Todo[],
  meetings: Meeting[],
  lists: TaskList[],
  listItems: TaskListItem[],
  taskLabel: string,
  listLabel: string,
  now = new Date()
): AlertItem[] {
  const dueTodos = todos
    .filter((item) => item.status === 'pending' && isAlertDue(item.scheduledAt, now))
    .map((item) => ({
      id: item.id,
      kind: 'todo' as const,
      title: item.title,
      meta: taskLabel,
      time: formatClock(item.scheduledAt),
      minutesLeft: minutesUntil(item.scheduledAt as string, now)
    }));
  const dueMeetings = meetings
    .filter((item) => item.decision === 'taken' && item.status === 'pending' && isAlertDue(item.scheduledAt, now))
    .map((item) => ({
      id: item.id,
      kind: 'meeting' as const,
      title: item.title,
      meta: item.source,
      time: formatClock(item.scheduledAt),
      minutesLeft: minutesUntil(item.scheduledAt, now)
    }));
  const dueLists = lists
    .filter(
      (list) =>
        isAlertDue(list.scheduledAt, now) &&
        listItems.some((item) => item.listId === list.id && item.status === 'pending')
    )
    .map((list) => ({
      id: list.id,
      kind: 'list' as const,
      title: list.title,
      meta: listLabel,
      time: formatClock(list.scheduledAt),
      minutesLeft: minutesUntil(list.scheduledAt as string, now)
    }));
  return [...dueMeetings, ...dueTodos, ...dueLists];
}

/** Builds the water reminder when the recommended glass schedule is behind. */
export function collectWaterAlert(
  glasses: number,
  snoozeUntil: string | null,
  startTime: string | null,
  title: string,
  meta: string,
  now = new Date()
): AlertItem | null {
  if (!isWaterReminderDue(glasses, snoozeUntil, startTime, now)) return null;
  return {
    id: 'water-reminder',
    kind: 'water',
    title,
    meta,
    time: '',
    minutesLeft: 0
  };
}

/** Groups due alerts that share the same clock time. */
export function groupAlertsByTime(items: AlertItem[]): Record<string, AlertItem[]> {
  return items.reduce<Record<string, AlertItem[]>>((groups, item) => {
    groups[item.time] = [...(groups[item.time] ?? []), item];
    return groups;
  }, {});
}
