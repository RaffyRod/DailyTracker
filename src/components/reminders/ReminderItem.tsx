import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Field } from '@/components/ui';
import { AlertItem } from '@/lib/alerts';
import { colors } from '@/theme/tokens';

export function ReminderItem({
  item,
  editing,
  nextTime,
  onDone,
  onEdit,
  onChangeTime,
  onSaveTime
}: {
  item: AlertItem;
  editing: boolean;
  nextTime: string;
  onDone: () => void;
  onEdit: () => void;
  onChangeTime: (value: string) => void;
  onSaveTime: () => void;
}) {
  const { t } = useTranslation();

  return (
    <View style={styles.item} testID={`alert-${item.id}`}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {item.meta} · {item.time}
      </Text>
      <View style={styles.actions}>
        <Button label={t('done')} testID={`alert-done-${item.id}`} onPress={onDone} />
        <Button label={t('changeTime')} tone="ghost" testID={`alert-move-${item.id}`} onPress={onEdit} />
      </View>
      {editing ? (
        <View>
          <Field value={nextTime} onChangeText={onChangeTime} placeholder={t('newTime')} testID="alert-new-time" />
          <Button label={t('save')} testID="alert-save-time" onPress={onSaveTime} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,93,115,0.35)' },
  title: { color: colors.ice, fontSize: 18, fontWeight: '700' },
  meta: { color: colors.mist, marginTop: 2, marginBottom: 8 },
  actions: { flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' }
});
