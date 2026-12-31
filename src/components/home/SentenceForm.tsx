import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Field, Glass } from '@/components/ui';
import { useSession } from '@/store/session';

export function SentenceForm() {
  const { t } = useTranslation();
  const createTodo = useSession((state) => state.createTodo);
  const [sentence, setSentence] = useState('');

  return (
    <Glass>
      <View style={styles.say}>
        <View style={styles.field}>
          <Field
            value={sentence}
            onChangeText={setSentence}
            placeholder={t('sentencePlaceholder')}
            testID="sentence-input"
            compact
          />
        </View>
        <Button
          label={t('add')}
          testID="sentence-add"
          compact
          onPress={() => {
            createTodo(sentence);
            setSentence('');
          }}
        />
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  say: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  field: { flex: 1 }
});
