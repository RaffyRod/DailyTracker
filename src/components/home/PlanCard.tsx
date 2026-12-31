import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Glass, Lead, Row } from '@/components/ui';
import { PlanItem, buildPlan, firstCluster } from '@/lib/plan';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

export function PlanCard() {
  const { t } = useTranslation();
  const colors = useColors();
  const meetings = useSession((state) => state.meetings);
  const todos = useSession((state) => state.todos);
  const lists = useSession((state) => state.lists);
  const listItems = useSession((state) => state.listItems);
  const stats = useSession((state) => state.stats);
  const markTodoDone = useSession((state) => state.markTodoDone);
  const markMeetingDone = useSession((state) => state.markMeetingDone);
  const markListDone = useSession((state) => state.markListDone);
  const plan = buildPlan(meetings, todos, lists, listItems, t('todos'), t('lists'));
  const cluster = firstCluster(plan);

  const openItem = (item: PlanItem) => {
    if (item.kind === 'todo') markTodoDone(item.id);
    else if (item.kind === 'meeting') markMeetingDone(item.id);
    else markListDone(item.id);
  };

  return (
    <Glass>
      <Text style={[styles.section, { color: colors.ice }]}>
        {t('today')} · {stats.plan}%
      </Text>
      {plan.length === 0 ? <Lead>{t('emptyTodos')}</Lead> : null}
      {plan.map((item, index) => (
        <Row
          key={item.id}
          title={item.title}
          meta={item.meta}
          done={item.done}
          divided={index > 0}
          testID={`plan-${item.id}`}
          onPress={() => openItem(item)}
        />
      ))}
      {cluster ? <Lead>{t('clusterNote', { time: cluster.time, count: cluster.count })}</Lead> : null}
    </Glass>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 18, marginBottom: 8, fontWeight: '400' }
});
