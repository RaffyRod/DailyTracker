import { Meeting, Todo } from '@/db/types';
import { formatClock, isDue } from '@/lib/time';

export type AlertItem = {
  id: string;
  kind: 'todo' | 'meeting';
  title: string;
  meta: string;
  time: string;
};

/** Collects due meetings and tasks that still need the user's attention. */
export function collectDueAlerts(todos: Todo[], meetings: Meeting[], taskLabel: string): AlertItem[] {
  const dueTodos = todos
    .filter((item) => item.status === 'pending' && isDue(item.scheduledAt))
    .map((item) => ({
      id: item.id,
      kind: 'todo' as const,
      title: item.title,
      meta: taskLabel,
      time: formatClock(item.scheduledAt)
    }));
  const dueMeetings = meetings
    .filter((item) => item.decision === 'taken' && item.status === 'pending' && isDue(item.scheduledAt))
    .map((item) => ({
      id: item.id,
      kind: 'meeting' as const,
      title: item.title,
      meta: item.source,
      time: formatClock(item.scheduledAt)
    }));
  return [...dueMeetings, ...dueTodos];
}

/** Groups due alerts that share the same clock time. */
export function groupAlertsByTime(items: AlertItem[]): Record<string, AlertItem[]> {
  return items.reduce<Record<string, AlertItem[]>>((groups, item) => {
    groups[item.time] = [...(groups[item.time] ?? []), item];
    return groups;
  }, {});
}
