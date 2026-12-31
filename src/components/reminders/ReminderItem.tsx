import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScheduleFields } from '@/components/schedule/ScheduleFields';
import { Button } from '@/components/ui';
import { AlertItem } from '@/lib/alerts';
import { useColors } from '@/theme/useColors';

export function ReminderItem({
  item,
  editing,
  nextDate,
  nextTime,
  onDone,
  onEdit,
  onLater,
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
  onLater?: () => void;
  onChangeDate: (value: string) => void;
  onChangeTime: (value: string) => void;
  onSaveTime: () => void;
}) {
  const { t } = useTranslation();
  const colors = useColors();
  const water = item.kind === 'water';

  return (
    <View style={styles.item} testID={`alert-${item.id}`}>
      <Text style={[styles.title, { color: colors.ice }]}>{item.title}</Text>
      <Text style={[styles.meta, { color: colors.mist }]}>
        {water
          ? item.meta
          : `${item.meta} · ${item.time}${item.minutesLeft > 0 ? ` · ${t('reminderLead', { count: item.minutesLeft })}` : ''}`}
      </Text>
      <View style={styles.actions}>
        <Button
          label={water ? t('addWater') : t('done')}
          testID={water ? 'alert-water-add' : `alert-done-${item.id}`}
          onPress={onDone}
        />
        {water ? (
          <Button label={t('waterLater')} tone="ghost" testID="alert-water-later" onPress={() => onLater?.()} />
        ) : (
          <Button label={t('changeTime')} tone="ghost" testID={`alert-move-${item.id}`} onPress={onEdit} />
        )}
      </View>
      {editing && !water ? (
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
  title: { fontSize: 18, fontWeight: '700' },
  meta: { marginTop: 2, marginBottom: 8 },
  actions: { flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' }
});
