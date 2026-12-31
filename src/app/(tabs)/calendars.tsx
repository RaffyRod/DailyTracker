import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MeetingCard } from '@/components/calendars/MeetingCard';
import { Button, Glass, Kicker, Lead, ListSkeleton, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export default function CalendarsScreen() {
  const { t } = useTranslation();
  const meetings = useSession((state) => state.meetings);
  const loadCalendars = useSession((state) => state.loadCalendars);
  const decideMeeting = useSession((state) => state.decideMeeting);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      await loadCalendars();
      setLoading(false);
    };
    void run();
  }, [loadCalendars]);

  return (
    <Screen>
      <Kicker>{t('calendars')}</Kicker>
      <Title>{t('validate')}</Title>
      <Lead>{t('calendarLead')}</Lead>
      <Button
        label={t('connectCalendars')}
        testID="load-calendars"
        onPress={() => {
          const run = async () => {
            setLoading(true);
            await loadCalendars();
            setLoading(false);
          };
          void run();
        }}
      />
      {loading ? (
        <ListSkeleton rows={3} />
      ) : (
        <Glass>
          {meetings.length === 0 ? <Lead>{t('noMeetings')}</Lead> : null}
          {meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} onDecide={decideMeeting} />
          ))}
        </Glass>
      )}
    </Screen>
  );
}
