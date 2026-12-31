import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Field, Glass } from '@/components/ui';
import { useSession } from '@/store/session';

export function SentenceForm() {
  const { t } = useTranslation();
  const createTodo = useSession((state) => state.createTodo);
  const [sentence, setSentence] = useState('');

  return (
    <Glass>
      <Field
        value={sentence}
        onChangeText={setSentence}
        placeholder={t('sentencePlaceholder')}
        testID="sentence-input"
      />
      <Button
        label={t('add')}
        testID="sentence-add"
        onPress={() => {
          createTodo(sentence);
          setSentence('');
        }}
      />
    </Glass>
  );
}
