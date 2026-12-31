import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Glass, Lead, Row } from '@/components/ui';
import { PlanItem, buildPlan } from '@/lib/plan';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

export function PlanList({ testPrefix = 'agenda', spine = false }: { testPrefix?: string; spine?: boolean }) {
  const { t } = useTranslation();
  const colors = useColors();
  const meetings = useSession((state) => state.meetings);
  const todos = useSession((state) => state.todos);
  const lists = useSession((state) => state.lists);
  const listItems = useSession((state) => state.listItems);
  const markMeetingDone = useSession((state) => state.markMeetingDone);
  const markTodoDone = useSession((state) => state.markTodoDone);
  const markListDone = useSession((state) => state.markListDone);
  const plan = buildPlan(meetings, todos, lists, listItems, t('todos'), t('lists'));

  const openItem = (item: PlanItem) => {
    if (item.kind === 'todo') markTodoDone(item.id);
    else if (item.kind === 'meeting') markMeetingDone(item.id);
    else markListDone(item.id);
  };

  const rows = plan.map((item) => (
    <View key={item.id} style={spine ? styles.node : null}>
      {spine ? <View style={[styles.dot, { backgroundColor: colors.ac, shadowColor: colors.ac }]} /> : null}
      <Glass style={spine ? styles.spineCard : undefined}>
        <Row
          title={spine ? `${item.time} · ${item.title}` : item.title}
          meta={spine ? item.detail : item.meta}
          done={item.done}
          divided={false}
          testID={`${testPrefix}-${item.id}`}
          onPress={() => openItem(item)}
        />
      </Glass>
    </View>
  ));

  if (spine) {
    return (
      <View style={styles.spine}>
        <LinearGradient colors={[colors.ac, colors.glassFill]} style={[styles.spineLine, { shadowColor: colors.ac }]} />
        {plan.length === 0 ? (
          <Glass>
            <Lead>{t('emptyTodos')}</Lead>
          </Glass>
        ) : (
          rows
        )}
      </View>
    );
  }

  return (
    <Glass>
      {plan.length === 0 ? <Lead>{t('emptyTodos')}</Lead> : null}
      {plan.map((item, index) => (
        <Row
          key={item.id}
          title={item.title}
          meta={item.meta}
          done={item.done}
          divided={index > 0}
          testID={`${testPrefix}-${item.id}`}
          onPress={() => openItem(item)}
        />
      ))}
    </Glass>
  );
}

const styles = StyleSheet.create({
  spine: {
    paddingLeft: 22,
    marginBottom: 8,
    position: 'relative'
  },
  spineLine: {
    position: 'absolute',
    left: 7,
    top: 0,
    bottom: 0,
    width: 2,
    borderRadius: 2,
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 }
  },
  node: { position: 'relative' },
  dot: {
    position: 'absolute',
    left: -28,
    top: 22,
    width: 10,
    height: 10,
    borderRadius: 5,
    zIndex: 1,
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 }
  },
  spineCard: { marginBottom: 10 }
});
