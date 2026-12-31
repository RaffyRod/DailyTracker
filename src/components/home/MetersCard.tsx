import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ProgressRing } from '@/components/fx/ProgressRing';
import { WaterCup } from '@/components/fx/WaterCup';
import { Glass } from '@/components/ui';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

export function MetersCard() {
  const { t } = useTranslation();
  const colors = useColors();
  const stats = useSession((state) => state.stats);
  const day = useSession((state) => state.day);
  const user = useSession((state) => state.user);
  const addWater = useSession((state) => state.addWater);

  return (
    <Glass>
      <View style={styles.row}>
        <View style={styles.meter}>
          <WaterCup glasses={day.water} onPress={addWater} />
          <Text style={[styles.label, { color: colors.mist }]}>
            {t('water')} {stats.water}%
          </Text>
          <Text style={[styles.pace, { color: colors.mist }]}>
            {user?.waterStartTime ? t('waterPaceFrom', { time: user.waterStartTime }) : t('waterStartUnset')}
          </Text>
        </View>
        <ProgressRing value={stats.habits} label={t('habits')} color={colors.water} />
        <ProgressRing value={stats.focus} label={t('focus')} color={colors.focus} />
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meter: { alignItems: 'center', flex: 1 },
  label: { marginTop: 6, fontSize: 12 },
  pace: { marginTop: 2, fontSize: 11, textAlign: 'center' }
});
