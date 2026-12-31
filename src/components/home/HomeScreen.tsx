import { useTranslation } from 'react-i18next';
import { DayStats } from '@/components/home/DayStats';
import { HabitList } from '@/components/home/HabitList';
import { MetersCard } from '@/components/home/MetersCard';
import { PlanCard } from '@/components/home/PlanCard';
import { SentenceForm } from '@/components/home/SentenceForm';
import { Columns, Glass, Kicker, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export function HomeScreen() {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const nexus = user?.theme === 'nexus';

  return (
    <Screen>
      <Kicker>{t('today')}</Kicker>
      <Title>{t('greeting', { name: user?.name ?? '' })}</Title>
      <SentenceForm />
      <DayStats showNexus={nexus} />
      <Columns
        left={<PlanCard />}
        right={
          <>
            <MetersCard />
            {nexus ? (
              <Glass>
                <HabitList />
              </Glass>
            ) : null}
          </>
        }
      />
    </Screen>
  );
}
