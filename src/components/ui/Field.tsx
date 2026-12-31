import { StyleSheet, TextInput } from 'react-native';
import { useColors } from '@/theme/useColors';

type FieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  testID?: string;
  compact?: boolean;
};

export function Field({ value, onChangeText, placeholder, testID, compact = false }: FieldProps) {
  const colors = useColors();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.mist}
      accessibilityLabel={placeholder}
      testID={testID}
      style={[
        styles.input,
        { color: colors.ice, backgroundColor: colors.field, borderColor: colors.line },
        compact ? styles.compact : null
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: 8
  },
  compact: { marginBottom: 0, borderRadius: 18 }
});
