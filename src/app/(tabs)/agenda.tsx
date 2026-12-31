import { useTranslation } from 'react-i18next';
import { PlanList } from '@/components/agenda/PlanList';
import { Kicker, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export default function AgendaScreen() {
  const { t } = useTranslation();
  const stats = useSession((state) => state.stats);

  return (
    <Screen>
      <Kicker>{t('agenda')}</Kicker>
      <Title>
        {t('plan')} · {stats.plan}%
      </Title>
      <PlanList />
    </Screen>
  );
}
