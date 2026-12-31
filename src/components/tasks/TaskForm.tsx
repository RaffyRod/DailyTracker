import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Field, Glass } from '@/components/ui';
import { useSession } from '@/store/session';

export function TaskForm() {
  const { t } = useTranslation();
  const createTodo = useSession((state) => state.createTodo);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');

  return (
    <Glass>
      <Field value={title} onChangeText={setTitle} placeholder={t('todoTitle')} testID="todo-title" />
      <Field value={time} onChangeText={setTime} placeholder={t('todoTime')} testID="todo-time" />
      <Button
        label={t('addTodo')}
        testID="todo-add"
        onPress={() => {
          createTodo(title, time || undefined);
          setTitle('');
          setTime('');
        }}
      />
    </Glass>
  );
}
