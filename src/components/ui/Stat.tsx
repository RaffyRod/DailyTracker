import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/tokens';

export function Stat({ label, value, testID }: { label: string; value: string; testID?: string }) {
  return (
    <View style={styles.stat} testID={testID}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  statValue: { color: colors.ice, fontSize: 22 },
  statLabel: { color: colors.mist, marginTop: 4, fontSize: 12 }
});
