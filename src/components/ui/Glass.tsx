import { ReactNode } from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { useColors } from '@/theme/useColors';

export function Glass({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.glass,
        {
          backgroundColor: colors.glassFill,
          borderColor: colors.glassBorder,
          borderTopColor: colors.glassShine,
          shadowColor: colors.ac
        },
        Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px) saturate(1.3)' } as ViewStyle) : null,
        style
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderRadius: 22,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    shadowOpacity: 0.22,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 }
  }
});
