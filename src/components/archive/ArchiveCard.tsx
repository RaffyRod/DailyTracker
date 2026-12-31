import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ArchiveEntry } from '@/db/types';
import { formatClock, formatSchedule } from '@/lib/time';
import { colors } from '@/theme/tokens';

export function ArchiveCard({ entry }: { entry: ArchiveEntry }) {
  const { t } = useTranslation();

  return (
    <View testID={`archive-${entry.id}`} style={styles.entry}>
      <Text style={styles.title}>{entry.title}</Text>
      <Text style={styles.meta}>
        {entry.kind === 'reschedule' ? t('rescheduled') : t('completed')} {formatClock(entry.completedAt)}
        {entry.scheduledAt ? ` · ${t('scheduled')} ${formatSchedule(entry.scheduledAt)}` : ''}
        {entry.previousScheduledAt
          ? ` · ${formatSchedule(entry.previousScheduledAt)} → ${formatSchedule(entry.scheduledAt)}`
          : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  entry: { marginBottom: 12 },
  title: { color: colors.ice, fontSize: 16 },
  meta: { color: colors.mist, marginTop: 4, lineHeight: 20 }
});
