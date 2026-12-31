import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@/theme/useColors';

type WaterCupProps = {
  glasses: number;
  onPress: () => void;
};

/** Glass cup whose water level animates as glasses are added. */
export function WaterCup({ glasses, onPress }: WaterCupProps) {
  const colors = useColors();
  const [fill] = useState(() => new Animated.Value(glasses / 8));

  useEffect(() => {
    Animated.timing(fill, { toValue: Math.min(1, glasses / 8), duration: 450, useNativeDriver: false }).start();
  }, [fill, glasses]);

  return (
    <Pressable accessibilityRole="button" testID="add-water" onPress={onPress} style={styles.cup}>
      <Animated.View
        style={[
          styles.water,
          {
            height: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] })
          }
        ]}
      >
        <LinearGradient colors={['#7fd0ff', '#2f7dff']} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View style={styles.labelWrap}>
        <Text style={[styles.label, { color: colors.ice }]}>{glasses}/8</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cup: {
    width: 72,
    height: 108,
    borderWidth: 2,
    borderColor: 'rgba(180,220,255,0.45)',
    shadowColor: '#50aaff',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    backgroundColor: 'rgba(4,10,16,0.72)',
    alignSelf: 'center'
  },
  water: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  labelWrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '700' }
});
