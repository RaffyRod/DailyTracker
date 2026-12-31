import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAnimatedNumber } from '@/components/fx/useAnimatedNumber';
import { colors } from '@/theme/tokens';

type ProgressRingProps = {
  value: number;
  label?: string;
  size?: number;
  color?: string;
  testID?: string;
};

/** Circular percent meter for day, habits, water and focus. */
export function ProgressRing({ value, label, size = 86, color = colors.ac, testID }: ProgressRingProps) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const shown = useAnimatedNumber(value);

  return (
    <View style={[styles.wrap, { width: size }]} testID={testID}>
      <View style={[styles.ring, { width: size, height: size }]}>
        <Svg
          viewBox="0 0 86 86"
          width={size}
          height={size}
          style={[styles.svg, Platform.OS === 'web' ? ({ filter: `drop-shadow(0 0 8px ${color})` } as object) : null]}
        >
          <Circle cx="43" cy="43" r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth="6" fill="none" />
          <Circle
            cx="43"
            cy="43"
            r={radius}
            stroke={color}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference - (Math.max(0, Math.min(100, shown)) / 100) * circumference}
          />
        </Svg>
        <Text style={styles.value}>{value}%</Text>
      </View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  ring: { alignItems: 'center', justifyContent: 'center' },
  svg: { transform: [{ rotate: '-90deg' }] },
  value: { position: 'absolute', color: colors.ice, fontSize: 18, fontWeight: '700' },
  label: { color: colors.mist, marginTop: 4, fontSize: 12 }
});
