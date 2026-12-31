import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar';
import { todayAt, uid } from '@/lib/time';
import { Meeting } from '@/db/types';

export type CalendarDraft = {
  id: string;
  title: string;
  source: string;
  scheduledAt: string;
};

function sourceFromName(name: string): string {
  const value = name.toLowerCase();
  if (value.includes('gmail') || value.includes('google')) return 'Gmail';
  if (
    value.includes('outlook') ||
    value.includes('microsoft') ||
    value.includes('office') ||
    value.includes('hotmail')
  ) {
    return 'Outlook';
  }
  return name || 'Calendar';
}

function webDrafts(): CalendarDraft[] {
  return [
    { id: 'web-outlook-standup', title: 'Standup de producto', source: 'Outlook', scheduledAt: todayAt('09:00') },
    { id: 'web-gmail-design', title: 'Revisión de diseño', source: 'Gmail', scheduledAt: todayAt('10:00') },
    { id: 'web-gmail-dentist', title: 'Dentista', source: 'Gmail', scheduledAt: todayAt('16:30') }
  ];
}

/** Reads today's Gmail and Outlook events from the phone, or sample events on web. */
export async function loadPhoneMeetings(): Promise<CalendarDraft[]> {
  if (Platform.OS === 'web') return webDrafts();

  const permission = await Calendar.requestCalendarPermissions();
  if (permission.status !== 'granted') return [];

  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const drafts: CalendarDraft[] = [];
  for (const calendar of calendars) {
    const sourceName =
      'name' in (calendar.source ?? {}) ? String((calendar.source as { name?: string }).name ?? '') : '';
    const source = sourceFromName(`${calendar.title} ${sourceName}`);
    if (source !== 'Gmail' && source !== 'Outlook') continue;
    const events = await calendar.listEvents(start, end);
    for (const event of events) {
      drafts.push({
        id: event.id || uid('evt'),
        title: event.title,
        source,
        scheduledAt: new Date(event.startDate).toISOString()
      });
    }
  }
  return drafts;
}

/** Converts calendar drafts into pending meetings for a user. */
export function draftsToMeetings(userId: string, drafts: CalendarDraft[], existing: Meeting[]): Meeting[] {
  return drafts.map((draft) => {
    const current = existing.find((item) => item.id === `${userId}-${draft.id}`);
    return (
      current ?? {
        id: `${userId}-${draft.id}`,
        userId,
        title: draft.title,
        source: draft.source,
        scheduledAt: draft.scheduledAt,
        decision: 'pending',
        status: 'pending',
        completedAt: null
      }
    );
  });
}
