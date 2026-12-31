import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Glass, Lead, Row } from '@/components/ui';
import { buildPlan } from '@/lib/plan';
import { useSession } from '@/store/session';
import { colors } from '@/theme/tokens';

export function PlanCard() {
  const { t } = useTranslation();
  const { meetings, todos, stats, markTodoDone, markMeetingDone } = useSession();
  const plan = buildPlan(meetings, todos, t('todos'));

  return (
    <Glass>
      <Text style={styles.section}>
        {t('plan')} · {stats.plan}%
      </Text>
      {plan.length === 0 ? <Lead>{t('emptyTodos')}</Lead> : null}
      {plan.map((item) => (
        <Row
          key={item.id}
          title={item.title}
          meta={item.meta}
          done={item.done}
          testID={`plan-${item.id}`}
          onPress={() => (item.kind === 'todo' ? markTodoDone(item.id) : markMeetingDone(item.id))}
        />
      ))}
    </Glass>
  );
}

const styles = StyleSheet.create({
  section: { color: colors.ice, fontSize: 18, marginBottom: 8 }
});
