import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScheduleFields } from '@/components/schedule/ScheduleFields';
import { Button, Field, Glass } from '@/components/ui';
import { dayKey } from '@/lib/time';
import { useSession } from '@/store/session';

export function ListForm() {
  const { t } = useTranslation();
  const createList = useSession((state) => state.createList);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(dayKey());
  const [time, setTime] = useState('');

  return (
    <Glass>
      <Field value={title} onChangeText={setTitle} placeholder={t('listTitle')} testID="list-title" />
      <ScheduleFields
        date={date}
        time={time}
        onDate={setDate}
        onTime={setTime}
        dateTestID="list-date"
        timeTestID="list-time"
      />
      <Button
        label={t('addList')}
        testID="list-add"
        onPress={() => {
          createList(title, time ? date : undefined, time || undefined);
          setTitle('');
          setTime('');
          setDate(dayKey());
        }}
      />
    </Glass>
  );
}
