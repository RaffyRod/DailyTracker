import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScheduleFields } from '@/components/schedule/ScheduleFields';
import { Button, Field, Glass } from '@/components/ui';
import { dayKey } from '@/lib/time';
import { useSession } from '@/store/session';

export function TaskForm() {
  const { t } = useTranslation();
  const createTodo = useSession((state) => state.createTodo);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(dayKey());
  const [time, setTime] = useState('');

  return (
    <Glass>
      <Field value={title} onChangeText={setTitle} placeholder={t('todoTitle')} testID="todo-title" />
      <ScheduleFields
        date={date}
        time={time}
        onDate={setDate}
        onTime={setTime}
        dateTestID="todo-date"
        timeTestID="todo-time"
      />
      <Button
        label={t('addTodo')}
        testID="todo-add"
        onPress={() => {
          createTodo(title, date, time || undefined);
          setTitle('');
          setTime('');
          setDate(dayKey());
        }}
      />
    </Glass>
  );
}
