import { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useResponsive } from '@/hooks/useResponsive';
import { useColors } from '@/theme/useColors';

export function Kicker({ children }: { children: ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.kicker, { color: colors.ac }]}>{children}</Text>;
}

export function Title({ children }: { children: ReactNode }) {
  const { isTablet } = useResponsive();
  const colors = useColors();
  return <Text style={[styles.title, { color: colors.ice }, isTablet ? styles.titleTablet : null]}>{children}</Text>;
}

export function Lead({ children }: { children: ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.lead, { color: colors.mist }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  kicker: {
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontSize: 11,
    marginBottom: 6
  },
  title: { fontSize: 30, marginBottom: 8, letterSpacing: -0.9, fontWeight: '400' },
  titleTablet: { fontSize: 38, letterSpacing: -1.1 },
  lead: { marginBottom: 12, lineHeight: 20, fontSize: 15 }
});
