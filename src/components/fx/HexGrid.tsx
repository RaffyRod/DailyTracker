import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

const POINTS = '25,2 75,2 98,50 75,98 25,98 2,50';

function HexCell({ value, label }: { value: number; label: string }) {
  const colors = useColors();
  const fillId = `hex-${label.replace(/\s+/g, '-')}`;
  return (
    <View style={styles.cell}>
      <Svg viewBox="0 0 100 100" width="100%" height={78}>
        <Defs>
          <LinearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.ac} stopOpacity="0.28" />
            <Stop offset="1" stopColor={colors.bg} stopOpacity="0.92" />
          </LinearGradient>
        </Defs>
        <Polygon points={POINTS} fill={`url(#${fillId})`} stroke={colors.ac} strokeWidth="2" />
      </Svg>
      <View style={styles.copy}>
        <Text style={[styles.value, { color: colors.ice }]}>{value}%</Text>
        <Text style={[styles.label, { color: colors.mist }]}>{label}</Text>
      </View>
    </View>
  );
}

/** Nexus lattice of live day percentages. */
export function HexGrid() {
  const { t } = useTranslation();
  const stats = useSession((state) => state.stats);

  return (
    <View style={styles.grid} testID="nexus-hexes">
      <HexCell value={stats.day} label={t('day')} />
      <HexCell value={stats.habits} label={t('habits')} />
      <HexCell value={stats.water} label={t('water')} />
      <HexCell value={stats.todos} label={t('todos')} />
      <HexCell value={stats.plan} label={t('plan')} />
      <HexCell value={stats.focus} label={t('focus')} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  cell: { width: '33.33%', alignItems: 'center', justifyContent: 'center', minHeight: 86 },
  copy: { position: 'absolute', alignItems: 'center' },
  value: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 11, marginTop: 2 }
});
