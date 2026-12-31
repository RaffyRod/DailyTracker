import { useTranslation } from 'react-i18next';
import { Row } from '@/components/ui';
import { useSession } from '@/store/session';

export function HabitList({ prefix = 'habit' }: { prefix?: string }) {
  const { t } = useTranslation();
  const { habits, markHabit } = useSession();

  return (
    <>
      {habits.map((habit) => (
        <Row
          key={habit.id}
          title={habit.title}
          meta={t('streak', { count: habit.streak })}
          done={habit.doneToday}
          testID={`${prefix}-${habit.id}`}
          onPress={() => markHabit(habit.id)}
        />
      ))}
    </>
  );
}
