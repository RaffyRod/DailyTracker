import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Glass, Stat } from '@/components/ui';
import { useSession } from '@/store/session';

export function MetersCard() {
  const { t } = useTranslation();
  const { stats, day, addWater } = useSession();

  return (
    <Glass>
      <View style={styles.row}>
        <Stat label={`${t('water')} ${day.water}/8`} value={`${stats.water}%`} />
        <Stat label={t('habits')} value={`${stats.habits}%`} />
        <Stat label={t('focus')} value={`${stats.focus}%`} />
      </View>
      <Button label={t('addWater')} testID="add-water" onPress={addWater} />
    </Glass>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 8 }
});
