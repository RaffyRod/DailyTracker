import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useResponsive } from '@/hooks/useResponsive';

/** Stacks children on phones and splits them into two columns on tablets. */
export function Columns({ left, right }: { left: ReactNode; right: ReactNode }) {
  const { isTablet } = useResponsive();
  if (!isTablet) {
    return (
      <>
        {left}
        {right}
      </>
    );
  }

  return (
    <View style={styles.row}>
      <View style={styles.column}>{left}</View>
      <View style={styles.column}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 16 },
  column: { flex: 1 }
});
