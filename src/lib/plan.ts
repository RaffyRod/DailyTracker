import { Meeting, TaskList, TaskListItem, Todo } from '@/db/types';
import { formatClock } from '@/lib/time';

export type PlanKind = 'meeting' | 'todo' | 'list';

export type PlanItem = {
  id: string;
  title: string;
  meta: string;
  time: string;
  detail: string;
  done: boolean;
  kind: PlanKind;
};

/** Builds the agenda from taken meetings, scheduled tasks and scheduled lists. */
export function buildPlan(
  meetings: Meeting[],
  todos: Todo[],
  lists: TaskList[],
  listItems: TaskListItem[],
  taskLabel: string,
  listLabel: string
): PlanItem[] {
  const taken = meetings
    .filter((item) => item.decision === 'taken')
    .map((item) => ({
      id: item.id,
      title: item.title,
      time: formatClock(item.scheduledAt),
      detail: item.source,
      meta: `${formatClock(item.scheduledAt)} · ${item.source}`,
      done: item.status === 'done',
      kind: 'meeting' as const
    }));
  const scheduled = todos
    .filter((item) => item.scheduledAt)
    .map((item) => ({
      id: item.id,
      title: item.title,
      time: formatClock(item.scheduledAt),
      detail: taskLabel,
      meta: `${formatClock(item.scheduledAt)} · ${taskLabel}`,
      done: item.status === 'done',
      kind: 'todo' as const
    }));
  const scheduledLists = lists
    .filter((list) => list.scheduledAt)
    .map((list) => {
      const items = listItems.filter((item) => item.listId === list.id);
      return {
        id: list.id,
        title: list.title,
        time: formatClock(list.scheduledAt),
        detail: listLabel,
        meta: `${formatClock(list.scheduledAt)} · ${listLabel}`,
        done: items.length > 0 && items.every((item) => item.status === 'done'),
        kind: 'list' as const
      };
    });
  return [...taken, ...scheduled, ...scheduledLists].sort((a, b) => a.meta.localeCompare(b.meta));
}

/** Returns the first hour that still has more than one open plan item. */
export function firstCluster(plan: PlanItem[]): { time: string; count: number } | null {
  const counts = new Map<string, number>();
  for (const item of plan) {
    if (item.done || !item.time) continue;
    counts.set(item.time, (counts.get(item.time) ?? 0) + 1);
  }
  for (const [time, count] of counts) {
    if (count > 1) return { time, count };
  }
  return null;
}
