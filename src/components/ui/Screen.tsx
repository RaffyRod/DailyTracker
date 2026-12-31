import { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuroraSky } from '@/components/fx/AuroraSky';
import { FadeIn } from '@/components/fx/FadeIn';
import { useResponsive } from '@/hooks/useResponsive';
import { useColors } from '@/theme/useColors';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const { contentWidth, pagePadding, isTablet } = useResponsive();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const content = (
    <FadeIn>
      <View
        style={[
          styles.inner,
          {
            width: contentWidth,
            paddingHorizontal: pagePadding,
            paddingTop: insets.top + (isTablet ? 16 : 8),
            paddingBottom: Math.max(insets.bottom, 16)
          }
        ]}
      >
        {children}
      </View>
    </FadeIn>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <AuroraSky />
      {scroll ? (
        <ScrollView
          style={styles.layer}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
          removeClippedSubviews={Platform.OS === 'android'}
          overScrollMode="never"
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.layer}>{content}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  layer: { flex: 1 },
  scroll: { alignItems: 'center', paddingBottom: 128 },
  inner: { alignSelf: 'center', maxWidth: 920 }
});
