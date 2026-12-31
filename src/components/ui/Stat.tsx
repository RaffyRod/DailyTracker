import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/theme/useColors';

export function Stat({ label, value, testID }: { label: string; value: string; testID?: string }) {
  const colors = useColors();
  return (
    <View style={styles.stat} testID={testID}>
      <Text style={[styles.statValue, { color: colors.ice }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mist }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  statValue: { fontSize: 22 },
  statLabel: { marginTop: 4, fontSize: 12 }
});
