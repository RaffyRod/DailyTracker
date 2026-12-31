import { useTranslation } from 'react-i18next';
import { MeetingCard } from '@/components/calendars/MeetingCard';
import { Button, Glass, Kicker, Lead, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export default function CalendarsScreen() {
  const { t } = useTranslation();
  const { meetings, loadCalendars, decideMeeting } = useSession();

  return (
    <Screen>
      <Kicker>{t('calendars')}</Kicker>
      <Title>{t('validate')}</Title>
      <Lead>{t('calendarLead')}</Lead>
      <Button label={t('connectCalendars')} testID="load-calendars" onPress={loadCalendars} />
      <Glass>
        {meetings.length === 0 ? <Lead>{t('noMeetings')}</Lead> : null}
        {meetings.map((meeting) => (
          <MeetingCard key={meeting.id} meeting={meeting} onDecide={decideMeeting} />
        ))}
      </Glass>
    </Screen>
  );
}
