import { Meeting, Todo } from '@/db/types';
import { formatClock } from '@/lib/time';

export type PlanItem = {
  id: string;
  title: string;
  meta: string;
  done: boolean;
  kind: 'meeting' | 'todo';
};

/** Builds the agenda from taken meetings and scheduled tasks. */
export function buildPlan(meetings: Meeting[], todos: Todo[], taskLabel: string): PlanItem[] {
  const taken = meetings
    .filter((item) => item.decision === 'taken')
    .map((item) => ({
      id: item.id,
      title: item.title,
      meta: `${formatClock(item.scheduledAt)} · ${item.source}`,
      done: item.status === 'done',
      kind: 'meeting' as const
    }));
  const scheduled = todos
    .filter((item) => item.scheduledAt)
    .map((item) => ({
      id: item.id,
      title: item.title,
      meta: `${formatClock(item.scheduledAt)} · ${taskLabel}`,
      done: item.status === 'done',
      kind: 'todo' as const
    }));
  return [...taken, ...scheduled].sort((a, b) => a.meta.localeCompare(b.meta));
}
