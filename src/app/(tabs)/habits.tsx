import { useTranslation } from 'react-i18next';
import { ProgressRing } from '@/components/fx/ProgressRing';
import { HabitForm } from '@/components/habits/HabitForm';
import { HabitList } from '@/components/home/HabitList';
import { Glass, Kicker, Lead, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export default function HabitsScreen() {
  const { t } = useTranslation();
  const stats = useSession((state) => state.stats);

  return (
    <Screen>
      <Kicker>{t('habits')}</Kicker>
      <Title>{stats.habits}%</Title>
      <Lead>{t('habitsLead')}</Lead>
      <ProgressRing value={stats.habits} size={160} />
      <HabitForm />
      <Glass>
        <HabitList prefix="habit-row" />
      </Glass>
    </Screen>
  );
}
