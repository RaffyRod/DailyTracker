import { useTranslation } from 'react-i18next';
import { useSession } from '@/store/session';
import { Button, Kicker, Screen, Stat, Title } from '@/components/ui';

export default function FocusScreen() {
  const { t } = useTranslation();
  const { stats, bumpFocus } = useSession();
  return (
    <Screen>
      <Kicker>{t('focus')}</Kicker>
      <Title>{stats.focus}%</Title>
      <Stat label={t('focus')} value={`${stats.focus}%`} testID="focus-percent" />
      <Button label={t('advanceFocus')} testID="focus-advance" onPress={bumpFocus} />
    </Screen>
  );
}
