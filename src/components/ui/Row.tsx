import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/theme/useColors';

type RowProps = {
  title: string;
  meta?: string;
  done?: boolean;
  onPress?: () => void;
  testID?: string;
  divided?: boolean;
};

export function Row({ title, meta, done, onPress, testID, divided = true }: RowProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      testID={testID}
      onPress={onPress}
      style={[styles.row, { borderTopColor: colors.line }, divided ? null : styles.flush]}
    >
      <View
        style={[
          styles.tick,
          { borderColor: colors.mist },
          done ? { backgroundColor: colors.ac, borderColor: colors.ac, shadowColor: colors.ac } : null
        ]}
      />
      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, { color: colors.ice }, done ? styles.rowDone : null]}>{title}</Text>
        {meta ? <Text style={[styles.rowMeta, { color: colors.mist }]}>{meta}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1
  },
  flush: { borderTopWidth: 0 },
  tick: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5
  },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 16 },
  rowDone: { textDecorationLine: 'line-through', opacity: 0.55 },
  rowMeta: { marginTop: 2 }
});
