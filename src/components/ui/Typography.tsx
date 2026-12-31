import { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useResponsive } from '@/hooks/useResponsive';
import { colors } from '@/theme/tokens';

export function Kicker({ children }: { children: ReactNode }) {
  return <Text style={styles.kicker}>{children}</Text>;
}

export function Title({ children }: { children: ReactNode }) {
  const { isTablet } = useResponsive();
  return <Text style={[styles.title, isTablet ? styles.titleTablet : null]}>{children}</Text>;
}

export function Lead({ children }: { children: ReactNode }) {
  return <Text style={styles.lead}>{children}</Text>;
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.ac,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontSize: 11,
    marginBottom: 6
  },
  title: { color: colors.ice, fontSize: 30, marginBottom: 8, letterSpacing: -0.9, fontWeight: '400' },
  titleTablet: { fontSize: 38, letterSpacing: -1.1 },
  lead: { color: colors.mist, marginBottom: 12, lineHeight: 20, fontSize: 15 }
});
