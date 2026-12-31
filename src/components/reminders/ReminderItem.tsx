import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScheduleFields } from '@/components/schedule/ScheduleFields';
import { Button } from '@/components/ui';
import { AlertItem } from '@/lib/alerts';
import { colors } from '@/theme/tokens';

export function ReminderItem({
  item,
  editing,
  nextDate,
  nextTime,
  onDone,
  onEdit,
  onChangeDate,
  onChangeTime,
  onSaveTime
}: {
  item: AlertItem;
  editing: boolean;
  nextDate: string;
  nextTime: string;
  onDone: () => void;
  onEdit: () => void;
  onChangeDate: (value: string) => void;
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
          <ScheduleFields
            date={nextDate}
            time={nextTime}
            onDate={onChangeDate}
            onTime={onChangeTime}
            dateTestID="alert-new-date"
            timeTestID="alert-new-time"
          />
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
