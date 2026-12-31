import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAnimatedNumber } from '@/components/fx/useAnimatedNumber';
import { useColors } from '@/theme/useColors';

type ProgressRingProps = {
  value: number;
  label?: string;
  size?: number;
  color?: string;
  testID?: string;
};

/** Circular percent meter for day, habits, water and focus. */
export function ProgressRing({ value, label, size = 86, color, testID }: ProgressRingProps) {
  const colors = useColors();
  const ringColor = color ?? colors.ac;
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
          style={[
            styles.svg,
            Platform.OS === 'web' ? ({ filter: `drop-shadow(0 0 8px ${ringColor})` } as object) : null
          ]}
        >
          <Circle cx="43" cy="43" r={radius} stroke={colors.line} strokeWidth="6" fill="none" />
          <Circle
            cx="43"
            cy="43"
            r={radius}
            stroke={ringColor}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference - (Math.max(0, Math.min(100, shown)) / 100) * circumference}
          />
        </Svg>
        <Text style={[styles.value, { color: colors.ice }]}>{value}%</Text>
      </View>
      {label ? <Text style={[styles.label, { color: colors.mist }]}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  ring: { alignItems: 'center', justifyContent: 'center' },
  svg: { transform: [{ rotate: '-90deg' }] },
  value: { position: 'absolute', fontSize: 18, fontWeight: '700' },
  label: { marginTop: 4, fontSize: 12 }
});
