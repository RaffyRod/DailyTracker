import { ReactNode, useEffect, useState } from 'react';
import { Animated, DimensionValue, StyleSheet, View, ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AuroraSky } from '@/components/fx/AuroraSky';
import { useResponsive } from '@/hooks/useResponsive';
import { useColors } from '@/theme/useColors';

const testing = process.env.EXPO_PUBLIC_TEST === '1';

type BoneProps = {
  width: DimensionValue;
  height: number;
  radius?: number;
  style?: ViewStyle;
};

/** Soft shimmer placeholder used while SQLite or calendars are still loading. */
export function SkeletonBone({ width, height, radius = 12, style }: BoneProps) {
  const [shift] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (testing) return;
    const loop = Animated.loop(Animated.timing(shift, { toValue: 1, duration: 1100, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [shift]);

  return (
    <View style={[styles.bone, { width, height, borderRadius: radius }, style]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.sheen,
          {
            transform: [
              {
                translateX: shift.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-80, 220]
                })
              }
            ]
          }
        ]}
      />
    </View>
  );
}

function SkeletonCard({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

/** Halo/Nexus boot placeholder: heading, sentence row, orbit, plan and meters. */
export function HomeSkeleton() {
  const { isTablet } = useResponsive();

  return (
    <View>
      <SkeletonBone width={92} height={10} radius={6} style={styles.kicker} />
      <SkeletonBone width="72%" height={isTablet ? 36 : 30} radius={10} style={styles.title} />
      <SkeletonCard>
        <View style={styles.row}>
          <SkeletonBone width="70%" height={40} radius={14} />
          <SkeletonBone width={72} height={40} radius={14} />
        </View>
      </SkeletonCard>
      <View style={styles.orbitWrap}>
        <SkeletonBone width={188} height={188} radius={94} />
      </View>
      {isTablet ? (
        <View style={styles.columns}>
          <SkeletonCard>
            <SkeletonBone width="48%" height={16} style={styles.line} />
            <SkeletonBone width="100%" height={18} style={styles.line} />
            <SkeletonBone width="86%" height={18} />
          </SkeletonCard>
          <SkeletonCard>
            <View style={styles.meters}>
              <SkeletonBone width={72} height={108} radius={18} />
              <SkeletonBone width={86} height={86} radius={43} />
              <SkeletonBone width={86} height={86} radius={43} />
            </View>
          </SkeletonCard>
        </View>
      ) : (
        <>
          <SkeletonCard>
            <SkeletonBone width="48%" height={16} style={styles.line} />
            <SkeletonBone width="100%" height={18} style={styles.line} />
            <SkeletonBone width="86%" height={18} />
          </SkeletonCard>
          <SkeletonCard>
            <View style={styles.meters}>
              <SkeletonBone width={72} height={108} radius={18} />
              <SkeletonBone width={86} height={86} radius={43} />
              <SkeletonBone width={86} height={86} radius={43} />
            </View>
          </SkeletonCard>
        </>
      )}
    </View>
  );
}

/** Compact list placeholder for archive, calendars and pending rows. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <SkeletonCard>
      {Array.from({ length: rows }, (_, index) => (
        <View key={`skel-row-${index}`} style={[styles.listRow, index > 0 ? styles.listSplit : null]}>
          <SkeletonBone width={22} height={22} radius={11} />
          <View style={styles.listCopy}>
            <SkeletonBone width="78%" height={14} />
            <SkeletonBone width="46%" height={10} style={styles.meta} />
          </View>
        </View>
      ))}
    </SkeletonCard>
  );
}

/** Full-screen Halo/Nexus loading surface shown before the day hydrates. */
export function BootSkeleton() {
  const { t } = useTranslation();
  const { contentWidth, pagePadding, isTablet } = useResponsive();
  const colors = useColors();

  return (
    <View
      style={[styles.screen, { backgroundColor: colors.bg }]}
      testID="app-skeleton"
      accessibilityLabel={t('loadingDay')}
    >
      <AuroraSky />
      <View
        style={[
          styles.inner,
          {
            width: contentWidth,
            paddingHorizontal: pagePadding,
            paddingTop: isTablet ? 28 : 20
          }
        ]}
      >
        <HomeSkeleton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  inner: { alignSelf: 'center', maxWidth: 920, width: '100%' },
  bone: {
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)'
  },
  sheen: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 72,
    backgroundColor: 'rgba(99,239,176,0.16)'
  },
  kicker: { marginBottom: 10 },
  title: { marginBottom: 16 },
  card: {
    backgroundColor: 'rgba(6,9,14,0.5)',
    borderRadius: 22,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)'
  },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
  orbitWrap: { alignItems: 'center', marginBottom: 16 },
  columns: { flexDirection: 'row', gap: 16 },
  line: { marginBottom: 10 },
  meters: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  listSplit: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' },
  listCopy: { flex: 1, gap: 6 },
  meta: { marginTop: 6 }
});
