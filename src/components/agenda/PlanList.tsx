import { useTranslation } from 'react-i18next';
import { Glass, Lead, Row } from '@/components/ui';
import { buildPlan } from '@/lib/plan';
import { useSession } from '@/store/session';

export function PlanList({ testPrefix = 'agenda' }: { testPrefix?: string }) {
  const { t } = useTranslation();
  const { meetings, todos, markMeetingDone, markTodoDone } = useSession();
  const plan = buildPlan(meetings, todos, t('todos'));

  return (
    <Glass>
      {plan.length === 0 ? <Lead>{t('emptyTodos')}</Lead> : null}
      {plan.map((item) => (
        <Row
          key={item.id}
          title={item.title}
          meta={item.meta}
          done={item.done}
          testID={`${testPrefix}-${item.id}`}
          onPress={() => (item.kind === 'todo' ? markTodoDone(item.id) : markMeetingDone(item.id))}
        />
      ))}
    </Glass>
  );
}
