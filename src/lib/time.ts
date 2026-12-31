/** Returns the local calendar day as YYYY-MM-DD. */
export function dayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Returns local HH:mm for a Date. */
export function clock(date = new Date()): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Builds an ISO timestamp for today at HH:mm. */
export function todayAt(hhmm: string, date = new Date()): string {
  const [hours, minutes] = hhmm.split(':').map(Number);
  const next = new Date(date);
  next.setHours(hours || 0, minutes || 0, 0, 0);
  return next.toISOString();
}

/** Formats an ISO timestamp as local HH:mm. */
export function formatClock(iso?: string | null): string {
  if (!iso) return '';
  return clock(new Date(iso));
}

/** True when the scheduled instant is due. */
export function isDue(iso?: string | null, now = new Date()): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() <= now.getTime();
}

/** Creates a unique id. */
export function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}
