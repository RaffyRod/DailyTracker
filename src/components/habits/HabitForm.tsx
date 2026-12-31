import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Field, Glass } from '@/components/ui';
import { useSession } from '@/store/session';

export function HabitForm() {
  const { t } = useTranslation();
  const createHabit = useSession((state) => state.createHabit);
  const [title, setTitle] = useState('');

  return (
    <Glass>
      <Field value={title} onChangeText={setTitle} placeholder={t('habitTitle')} testID="habit-title" />
      <Button
        label={t('addHabit')}
        testID="habit-add"
        onPress={() => {
          createHabit(title);
          setTitle('');
        }}
      />
    </Glass>
  );
}
