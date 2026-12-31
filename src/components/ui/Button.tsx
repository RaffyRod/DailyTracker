import { Pressable, StyleSheet, Text } from 'react-native';
import { useColors } from '@/theme/useColors';

type ButtonProps = {
  label: string;
  onPress: () => void;
  testID?: string;
  tone?: 'lit' | 'ghost';
  compact?: boolean;
};

export function Button({ label, onPress, testID, tone = 'lit', compact = false }: ButtonProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={[
        styles.button,
        tone === 'lit' ? { backgroundColor: colors.ac, shadowColor: colors.ac } : { backgroundColor: colors.ghost },
        compact ? styles.compact : null
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          { color: tone === 'lit' ? colors.ink : colors.ice },
          tone === 'lit' ? styles.buttonTextLit : null
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 8,
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 }
  },
  compact: { marginBottom: 0 },
  buttonText: { fontWeight: '600' },
  buttonTextLit: { fontWeight: '700' }
});
