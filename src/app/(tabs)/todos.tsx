import { useTranslation } from 'react-i18next';
import { PendingLists } from '@/components/lists/PendingLists';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskList } from '@/components/tasks/TaskList';
import { Columns, Kicker, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export default function TodosScreen() {
  const { t } = useTranslation();
  const stats = useSession((state) => state.stats);

  return (
    <Screen>
      <Kicker>{t('todos')}</Kicker>
      <Title>
        {t('todos')} · {stats.todos}%
      </Title>
      <Columns left={<TaskForm />} right={<TaskList />} />
      <Kicker>{t('lists')}</Kicker>
      <Title>{t('lists')}</Title>
      <PendingLists />
    </Screen>
  );
}
