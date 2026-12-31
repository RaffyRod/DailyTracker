import { Meeting, TaskList, TaskListItem, Todo } from '@/db/types';
import { formatClock, isDue } from '@/lib/time';

export type AlertKind = 'todo' | 'meeting' | 'list';

export type AlertItem = {
  id: string;
  kind: AlertKind;
  title: string;
  meta: string;
  time: string;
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
    .filter((item) => item.status === 'pending' && isDue(item.scheduledAt, now))
    .map((item) => ({
      id: item.id,
      kind: 'todo' as const,
      title: item.title,
      meta: taskLabel,
      time: formatClock(item.scheduledAt)
    }));
  const dueMeetings = meetings
    .filter((item) => item.decision === 'taken' && item.status === 'pending' && isDue(item.scheduledAt, now))
    .map((item) => ({
      id: item.id,
      kind: 'meeting' as const,
      title: item.title,
      meta: item.source,
      time: formatClock(item.scheduledAt)
    }));
  const dueLists = lists
    .filter(
      (list) =>
        isDue(list.scheduledAt, now) && listItems.some((item) => item.listId === list.id && item.status === 'pending')
    )
    .map((list) => ({
      id: list.id,
      kind: 'list' as const,
      title: list.title,
      meta: listLabel,
      time: formatClock(list.scheduledAt)
    }));
  return [...dueMeetings, ...dueTodos, ...dueLists];
}

/** Groups due alerts that share the same clock time. */
export function groupAlertsByTime(items: AlertItem[]): Record<string, AlertItem[]> {
  return items.reduce<Record<string, AlertItem[]>>((groups, item) => {
    groups[item.time] = [...(groups[item.time] ?? []), item];
    return groups;
  }, {});
}
