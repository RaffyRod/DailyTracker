import { useTranslation } from 'react-i18next';
import { Glass, Lead, Row } from '@/components/ui';
import { formatSchedule } from '@/lib/time';
import { useSession } from '@/store/session';

export function TaskList() {
  const { t } = useTranslation();
  const todos = useSession((state) => state.todos);
  const markTodoDone = useSession((state) => state.markTodoDone);

  return (
    <Glass>
      {todos.length === 0 ? <Lead>{t('emptyTodos')}</Lead> : null}
      {todos.map((todo, index) => (
        <Row
          key={todo.id}
          title={todo.title}
          meta={
            todo.scheduledAt
              ? `${formatSchedule(todo.scheduledAt)} · ${todo.status === 'done' ? t('done') : t('pending')}`
              : t('pending')
          }
          done={todo.status === 'done'}
          divided={index > 0}
          testID={`todo-${todo.id}`}
          onPress={() => markTodoDone(todo.id)}
        />
      ))}
    </Glass>
  );
}
