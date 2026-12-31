import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { useAnimatedNumber } from '@/components/fx/useAnimatedNumber';
import { useColors } from '@/theme/useColors';

type OrbitMeterProps = {
  day: number;
  habits: number;
  water: number;
};

function arc(radius: number, value: number) {
  const length = 2 * Math.PI * radius;
  return {
    dasharray: `${length} ${length}`,
    dashoffset: length * (1 - Math.max(0, Math.min(100, value)) / 100)
  };
}

/** Halo/Nexus orbit: outer day, middle habits, inner water. */
export function OrbitMeter({ day, habits, water }: OrbitMeterProps) {
  const { t } = useTranslation();
  const colors = useColors();
  const dayValue = useAnimatedNumber(day);
  const habitsValue = useAnimatedNumber(habits);
  const waterValue = useAnimatedNumber(water);
  const outer = arc(112, dayValue);
  const middle = arc(92, habitsValue);
  const inner = arc(72, waterValue);

  return (
    <View style={styles.wrap} testID="day-percent">
      <View style={styles.orbit}>
        <Svg
          viewBox="0 0 250 250"
          width={188}
          height={188}
          style={[
            styles.svg,
            Platform.OS === 'web' ? ({ filter: `drop-shadow(0 0 10px ${colors.ac})` } as object) : null
          ]}
        >
          <Circle cx="125" cy="125" r="112" fill="none" stroke={colors.line} strokeWidth="10" />
          <Circle
            cx="125"
            cy="125"
            r="112"
            fill="none"
            stroke={colors.ac}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={outer.dasharray}
            strokeDashoffset={outer.dashoffset}
          />
          <Circle cx="125" cy="125" r="92" fill="none" stroke={colors.line} strokeWidth="10" />
          <Circle
            cx="125"
            cy="125"
            r="92"
            fill="none"
            stroke={colors.water}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={middle.dasharray}
            strokeDashoffset={middle.dashoffset}
          />
          <Circle cx="125" cy="125" r="72" fill="none" stroke={colors.line} strokeWidth="10" />
          <Circle
            cx="125"
            cy="125"
            r="72"
            fill="none"
            stroke={colors.focus}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={inner.dasharray}
            strokeDashoffset={inner.dashoffset}
          />
        </Svg>
        <View style={[styles.core, { backgroundColor: colors.glassFill, borderColor: colors.line }]}>
          <Text style={[styles.percent, { color: colors.ice }]} testID="stat-day">
            {day}%
          </Text>
          <Text style={[styles.caption, { color: colors.mist }]}>{t('dayValidated')}</Text>
        </View>
      </View>
      <View style={styles.legend}>
        <Text style={[styles.legendItem, { color: colors.mist }]}>
          <Text style={{ color: colors.ac }}>● </Text>
          {t('day')}
        </Text>
        <Text style={[styles.legendItem, { color: colors.mist }]} testID="stat-habits">
          <Text style={{ color: colors.water }}>● </Text>
          {t('habits')} {habits}%
        </Text>
        <Text style={[styles.legendItem, { color: colors.mist }]} testID="stat-water">
          <Text style={{ color: colors.focus }}>● </Text>
          {t('water')} {water}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginBottom: 8 },
  orbit: { width: 188, height: 188, alignItems: 'center', justifyContent: 'center' },
  svg: { transform: [{ rotate: '-90deg' }] },
  core: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1
  },
  percent: { fontSize: 22, fontWeight: '700' },
  caption: { fontSize: 11, marginTop: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 8 },
  legendItem: { fontSize: 12 }
});
