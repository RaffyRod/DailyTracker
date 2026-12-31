import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { Meeting, MeetingDecision } from '@/db/types';
import { formatClock } from '@/lib/time';
import { useColors } from '@/theme/useColors';

export function MeetingCard({
  meeting,
  onDecide
}: {
  meeting: Meeting;
  onDecide: (id: string, decision: MeetingDecision) => void;
}) {
  const { t } = useTranslation();
  const colors = useColors();
  const status =
    meeting.decision === 'taken' ? t('taken') : meeting.decision === 'skipped' ? t('skipped') : t('pending');

  return (
    <View style={[styles.card, { borderTopColor: colors.line }]} testID={`meeting-${meeting.id}`}>
      <Text style={[styles.title, { color: colors.ice }]}>{meeting.title}</Text>
      <Text style={[styles.meta, { color: colors.mist }]}>
        {formatClock(meeting.scheduledAt)} · {meeting.source} · {status}
      </Text>
      <View style={styles.actions}>
        <Button label={t('take')} testID={`take-${meeting.id}`} onPress={() => onDecide(meeting.id, 'taken')} />
        <Button
          label={t('skip')}
          tone="ghost"
          testID={`skip-${meeting.id}`}
          onPress={() => onDecide(meeting.id, 'skipped')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 10, borderTopWidth: 1 },
  title: { fontSize: 16 },
  meta: { marginBottom: 8, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' }
});
