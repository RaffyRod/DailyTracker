import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/tokens';

type RowProps = {
  title: string;
  meta?: string;
  done?: boolean;
  onPress?: () => void;
  testID?: string;
  divided?: boolean;
};

export function Row({ title, meta, done, onPress, testID, divided = true }: RowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      testID={testID}
      onPress={onPress}
      style={[styles.row, divided ? null : styles.flush]}
    >
      <View style={[styles.tick, done ? styles.tickOn : null]} />
      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, done ? styles.rowDone : null]}>{title}</Text>
        {meta ? <Text style={styles.rowMeta}>{meta}</Text> : null}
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
    borderTopWidth: 1,
    borderTopColor: colors.line
  },
  flush: { borderTopWidth: 0 },
  tick: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)'
  },
  tickOn: {
    backgroundColor: colors.ac,
    borderColor: colors.ac,
    shadowColor: colors.ac,
    shadowOpacity: 0.7,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 }
  },
  rowBody: { flex: 1 },
  rowTitle: { color: colors.ice, fontSize: 16 },
  rowDone: { textDecorationLine: 'line-through', opacity: 0.55 },
  rowMeta: { color: colors.mist, marginTop: 2 }
});
