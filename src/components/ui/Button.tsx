import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/theme/tokens';

type ButtonProps = {
  label: string;
  onPress: () => void;
  testID?: string;
  tone?: 'lit' | 'ghost';
  compact?: boolean;
};

export function Button({ label, onPress, testID, tone = 'lit', compact = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={[styles.button, tone === 'lit' ? styles.buttonLit : styles.buttonGhost, compact ? styles.compact : null]}
    >
      <Text style={[styles.buttonText, tone === 'lit' ? styles.buttonTextLit : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 8
  },
  compact: { marginBottom: 0 },
  buttonLit: {
    backgroundColor: colors.ac,
    shadowColor: colors.ac,
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 }
  },
  buttonGhost: { backgroundColor: 'rgba(255,255,255,0.08)' },
  buttonText: { color: colors.ice, fontWeight: '600' },
  buttonTextLit: { color: colors.ink, fontWeight: '700' }
});
