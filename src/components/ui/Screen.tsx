import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '@/hooks/useResponsive';
import { colors } from '@/theme/tokens';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const { contentWidth, pagePadding, isTablet } = useResponsive();
  const insets = useSafeAreaInsets();
  const content = (
    <View
      style={[
        styles.inner,
        {
          width: contentWidth,
          paddingHorizontal: pagePadding,
          paddingTop: isTablet ? 16 : 8,
          paddingBottom: Math.max(insets.bottom, 16)
        }
      ]}
    >
      {children}
    </View>
  );

  if (!scroll) {
    return <View style={styles.screen}>{content}</View>;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      {content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { alignItems: 'center', paddingBottom: 48 },
  inner: { alignSelf: 'center', maxWidth: 920 }
});
