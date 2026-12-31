import { StyleSheet, TextInput } from 'react-native';
import { colors } from '@/theme/tokens';

type FieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  testID?: string;
};

export function Field({ value, onChangeText, placeholder, testID }: FieldProps) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.mist}
      accessibilityLabel={placeholder}
      testID={testID}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.ice,
    backgroundColor: 'rgba(2,4,8,0.45)',
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 8
  }
});
