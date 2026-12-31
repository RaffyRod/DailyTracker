import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MeetingCard } from '@/components/calendars/MeetingCard';
import { MyDayWindow } from '@/components/day/MyDayWindow';
import { Button, Glass, Kicker, Lead, ListSkeleton, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export default function CalendarsScreen() {
  const { t } = useTranslation();
  const meetings = useSession((state) => state.meetings);
  const loadCalendars = useSession((state) => state.loadCalendars);
  const decideMeeting = useSession((state) => state.decideMeeting);
  const [loading, setLoading] = useState(true);
  const [showDay, setShowDay] = useState(false);

  const runLoad = async () => {
    setLoading(true);
    await loadCalendars();
    setLoading(false);
    setShowDay(true);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await loadCalendars();
      setLoading(false);
      setShowDay(true);
    };
    void load();
  }, [loadCalendars]);

  return (
    <Screen>
      <Kicker>{t('calendars')}</Kicker>
      <Title>{t('validate')}</Title>
      <Lead>{t('calendarLead')}</Lead>
      <Button label={t('connectCalendars')} testID="load-calendars" onPress={() => void runLoad()} />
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
      <MyDayWindow
        visible={showDay && !loading}
        onClose={() => setShowDay(false)}
        onOpenLog={() => {
          setShowDay(false);
          router.push('/(tabs)/vitacora');
        }}
      />
    </Screen>
  );
}
