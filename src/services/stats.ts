import { Habit, Meeting, Todo } from '@/db/types';

export type Stats = {
  day: number;
  todos: number;
  habits: number;
  water: number;
  plan: number;
  focus: number;
};

function pct(done: number, total: number): number {
  return total ? Math.round((done / total) * 100) : 0;
}

/** Computes live day percentages from current user data. */
export function computeStats(todos: Todo[], habits: Habit[], meetings: Meeting[], water: number, focus: number): Stats {
  const taken = meetings.filter((item) => item.decision === 'taken');
  const planItems = [
    ...taken.map((item) => item.status === 'done'),
    ...todos.filter((item) => item.scheduledAt).map((item) => item.status === 'done')
  ];
  const todoDone = todos.filter((item) => item.status === 'done').length;
  const habitDone = habits.filter((item) => item.doneToday).length;
  const planDone = planItems.filter(Boolean).length;
  return {
    todos: pct(todoDone, todos.length),
    habits: pct(habitDone, habits.length),
    water: pct(water, 8),
    plan: pct(planDone, planItems.length),
    focus,
    day: pct(todoDone + habitDone + planDone, todos.length + habits.length + planItems.length)
  };
}
