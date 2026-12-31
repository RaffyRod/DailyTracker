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

/** Builds an ISO timestamp from YYYY-MM-DD and HH:mm. */
export function atDateTime(day: string, hhmm: string): string {
  const [year, month, date] = day.split('-').map(Number);
  const [hours, minutes] = hhmm.split(':').map(Number);
  return new Date(year, (month || 1) - 1, date || 1, hours || 0, minutes || 0, 0, 0).toISOString();
}

/** Formats an ISO timestamp as local date and time. */
export function formatSchedule(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  return `${dayKey(date)} · ${clock(date)}`;
}

/** Formats today as a weekday heading for the Halo and Nexus homes. */
export function formatDayHeading(locale: string, date = new Date()): string {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es' : 'en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(date);
}

export type DayPeriod = 'morning' | 'afternoon' | 'evening';

/** Returns the Halo/Nexus greeting period for the local hour. */
export function dayPeriod(date = new Date()): DayPeriod {
  const hour = date.getHours();
  if (hour < 12) return 'morning';
  if (hour < 19) return 'afternoon';
  return 'evening';
}

/** Builds the i18n key for the time-of-day greeting. */
export function greetingKey(date = new Date()): `greeting${Capitalize<DayPeriod>}` {
  const period = dayPeriod(date);
  return `greeting${period[0].toUpperCase()}${period.slice(1)}` as `greeting${Capitalize<DayPeriod>}`;
}

/** Minutes before an activity when its alert should appear. */
export const ACTIVITY_ALERT_LEAD_MINUTES = 10;

/** True when the scheduled instant is due. */
export function isDue(iso?: string | null, now = new Date()): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() <= now.getTime();
}

/** True when an activity alert should already be visible, including the lead window. */
export function isAlertDue(iso?: string | null, now = new Date(), leadMinutes = ACTIVITY_ALERT_LEAD_MINUTES): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() - leadMinutes * 60000 <= now.getTime();
}

/** Whole minutes remaining until the scheduled instant. */
export function minutesUntil(iso: string, now = new Date()): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - now.getTime()) / 60000));
}

/** Creates a unique id. */
export function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}
