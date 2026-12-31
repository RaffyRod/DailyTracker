import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Stat } from '@/components/ui';
import { useSession } from '@/store/session';

export function DayStats({ showNexus }: { showNexus: boolean }) {
  const { t } = useTranslation();
  const stats = useSession((state) => state.stats);

  return (
    <View testID="day-percent">
      <View style={styles.row}>
        <Stat label={t('day')} value={`${stats.day}%`} testID="stat-day" />
        <Stat label={t('habits')} value={`${stats.habits}%`} testID="stat-habits" />
        <Stat label={t('water')} value={`${stats.water}%`} testID="stat-water" />
      </View>
      {showNexus ? (
        <View style={styles.row} testID="nexus-hexes">
          <Stat label={t('todos')} value={`${stats.todos}%`} />
          <Stat label={t('plan')} value={`${stats.plan}%`} />
          <Stat label={t('focus')} value={`${stats.focus}%`} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 8 }
});
