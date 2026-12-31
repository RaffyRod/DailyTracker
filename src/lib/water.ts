/** Daily glass goal used by the water meter and reminders. */
export const WATER_GOAL = 8;

/** Recommended minutes between glasses across the waking day. */
export const WATER_INTERVAL_MINUTES = 120;

/** Builds today's first water reminder instant from the user's chosen start time. */
export function waterWindowStart(startTime: string, now = new Date()): Date {
  const [hours, minutes] = startTime.split(':').map(Number);
  const start = new Date(now);
  start.setHours(hours || 0, minutes || 0, 0, 0);
  return start;
}

/** Returns how many glasses should already be logged by this time. */
export function expectedWaterGlasses(startTime: string | null, now = new Date()): number {
  if (!startTime) return 0;
  const start = waterWindowStart(startTime, now);
  if (now.getTime() < start.getTime()) return 0;
  const elapsed = Math.floor((now.getTime() - start.getTime()) / (WATER_INTERVAL_MINUTES * 60000));
  return Math.min(WATER_GOAL, elapsed + 1);
}

/** True when the user is behind the recommended glass schedule and not snoozed. */
export function isWaterReminderDue(
  glasses: number,
  snoozeUntil: string | null,
  startTime: string | null,
  now = new Date()
): boolean {
  if (!startTime || glasses >= WATER_GOAL) return false;
  if (snoozeUntil && new Date(snoozeUntil).getTime() > now.getTime()) return false;
  return glasses < expectedWaterGlasses(startTime, now);
}
