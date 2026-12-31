import { useTranslation } from 'react-i18next';
import { Lead, Row } from '@/components/ui';
import { useSession } from '@/store/session';

export function HabitList({ prefix = 'habit' }: { prefix?: string }) {
  const { t } = useTranslation();
  const habits = useSession((state) => state.habits);
  const markHabit = useSession((state) => state.markHabit);

  return (
    <>
      {habits.length === 0 ? <Lead>{t('emptyHabits')}</Lead> : null}
      {habits.map((habit, index) => (
        <Row
          key={habit.id}
          title={habit.title}
          meta={t('streak', { count: habit.streak })}
          done={habit.doneToday}
          divided={index > 0}
          testID={`${prefix}-${habit.id}`}
          onPress={() => markHabit(habit.id)}
        />
      ))}
    </>
  );
}
