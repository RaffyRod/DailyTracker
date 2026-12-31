import { useTranslation } from 'react-i18next';
import { ProgressRing } from '@/components/fx/ProgressRing';
import { useSession } from '@/store/session';
import { Button, Kicker, Screen, Title } from '@/components/ui';
import { useColors } from '@/theme/useColors';

export default function FocusScreen() {
  const { t } = useTranslation();
  const colors = useColors();
  const stats = useSession((state) => state.stats);
  const bumpFocus = useSession((state) => state.bumpFocus);
  return (
    <Screen>
      <Kicker>{t('focus')}</Kicker>
      <Title>{stats.focus}%</Title>
      <ProgressRing value={stats.focus} size={180} color={colors.focus} testID="focus-percent" />
      <Button label={t('advanceFocus')} testID="focus-advance" onPress={bumpFocus} />
    </Screen>
  );
}
