import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { Meeting, MeetingDecision } from '@/db/types';
import { formatClock } from '@/lib/time';
import { colors } from '@/theme/tokens';

export function MeetingCard({
  meeting,
  onDecide
}: {
  meeting: Meeting;
  onDecide: (id: string, decision: MeetingDecision) => void;
}) {
  const { t } = useTranslation();
  const status =
    meeting.decision === 'taken' ? t('taken') : meeting.decision === 'skipped' ? t('skipped') : t('pending');

  return (
    <View style={styles.card} testID={`meeting-${meeting.id}`}>
      <Text style={styles.title}>{meeting.title}</Text>
      <Text style={styles.meta}>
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
  card: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.line },
  title: { color: colors.ice, fontSize: 16 },
  meta: { color: colors.mist, marginBottom: 8, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' }
});
