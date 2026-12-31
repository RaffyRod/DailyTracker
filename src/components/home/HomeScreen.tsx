import { useTranslation } from 'react-i18next';
import { PlanList } from '@/components/agenda/PlanList';
import { DayStats } from '@/components/home/DayStats';
import { MetersCard } from '@/components/home/MetersCard';
import { PlanCard } from '@/components/home/PlanCard';
import { SentenceForm } from '@/components/home/SentenceForm';
import { Columns, Kicker, Screen, Title } from '@/components/ui';
import { formatDayHeading, greetingKey } from '@/lib/time';
import { useSession } from '@/store/session';

export function HomeScreen() {
  const { t, i18n } = useTranslation();
  const user = useSession((state) => state.user);
  const nexus = user?.theme === 'nexus';

  return (
    <Screen>
      <Kicker>{formatDayHeading(i18n.language)}</Kicker>
      <Title>{t(greetingKey(), { name: user?.name ?? '' })}</Title>
      <SentenceForm />
      <DayStats showNexus={nexus} />
      {nexus ? (
        <>
          <PlanList testPrefix="plan" spine />
          <MetersCard />
        </>
      ) : (
        <Columns left={<PlanCard />} right={<MetersCard />} />
      )}
    </Screen>
  );
}
