import { ReactNode, useCallback, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';

/** Soft rise-in used on Halo and Nexus screens. */
export function FadeIn({ children }: { children: ReactNode }) {
  const [progress] = useState(() => new Animated.Value(0));

  useFocusEffect(
    useCallback(() => {
      progress.setValue(0);
      const animation = Animated.timing(progress, { toValue: 1, duration: 400, useNativeDriver: true });
      animation.start();
      return () => animation.stop();
    }, [progress])
  );

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }]
        }
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' }
});
