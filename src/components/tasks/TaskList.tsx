import { useTranslation } from 'react-i18next';
import { Glass, Lead, Row } from '@/components/ui';
import { formatClock } from '@/lib/time';
import { useSession } from '@/store/session';

export function TaskList() {
  const { t } = useTranslation();
  const { todos, markTodoDone } = useSession();

  return (
    <Glass>
      {todos.length === 0 ? <Lead>{t('emptyTodos')}</Lead> : null}
      {todos.map((todo) => (
        <Row
          key={todo.id}
          title={todo.title}
          meta={
            todo.scheduledAt
              ? `${formatClock(todo.scheduledAt)} · ${todo.status === 'done' ? t('done') : t('pending')}`
              : t('pending')
          }
          done={todo.status === 'done'}
          testID={`todo-${todo.id}`}
          onPress={() => markTodoDone(todo.id)}
        />
      ))}
    </Glass>
  );
}
