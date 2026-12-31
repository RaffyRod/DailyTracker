import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { clock } from '@/lib/time';
import { colors } from '@/theme/tokens';

const HOURS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'));

type ClockPickerProps = {
  value: string;
  onChange: (value: string) => void;
  testID?: string;
};

/** Lets the user pick a time from a clock instead of typing HH:mm. */
export function ClockPicker({ value, onChange, testID = 'todo-time' }: ClockPickerProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [hour, minute] = (value || clock()).split(':');

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('pickTime')}
        testID={testID}
        onPress={() => {
          if (!value) onChange(clock());
          setVisible(true);
        }}
        style={styles.trigger}
      >
        <Text style={styles.label}>{t('todoTime')}</Text>
        <Text style={styles.value}>{value || t('pickTime')}</Text>
      </Pressable>
      {visible ? (
        <Modal visible transparent animationType="fade">
          <View style={styles.veil}>
            <View style={styles.card} testID="clock-picker">
              <Text style={styles.title}>{t('pickTime')}</Text>
              <Text style={styles.preview}>
                {hour}:{minute}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                {HOURS.map((item) => (
                  <Pressable
                    key={item}
                    testID={`clock-hour-${item}`}
                    onPress={() => onChange(`${item}:${minute || '00'}`)}
                    style={[styles.chip, item === hour ? styles.chipOn : null]}
                  >
                    <Text style={[styles.chipText, item === hour ? styles.chipTextOn : null]}>{item}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                {MINUTES.map((item) => (
                  <Pressable
                    key={item}
                    testID={`clock-minute-${item}`}
                    onPress={() => onChange(`${hour || '00'}:${item}`)}
                    style={[styles.chip, item === minute ? styles.chipOn : null]}
                  >
                    <Text style={[styles.chipText, item === minute ? styles.chipTextOn : null]}>{item}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Button label={t('save')} testID="clock-save" onPress={() => setVisible(false)} />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(2,4,8,0.45)',
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 8
  },
  label: { color: colors.mist, fontSize: 12, marginBottom: 4 },
  value: { color: colors.ice, fontSize: 16 },
  veil: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 18 },
  card: {
    backgroundColor: 'rgba(8,12,16,0.94)',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line
  },
  title: { color: colors.ice, fontSize: 20, marginBottom: 8 },
  preview: { color: colors.ac, fontSize: 36, fontWeight: '800', textAlign: 'center', marginBottom: 12 },
  row: { gap: 8, paddingBottom: 12 },
  chip: {
    minWidth: 48,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center'
  },
  chipOn: { backgroundColor: colors.ac },
  chipText: { color: colors.ice, fontWeight: '700' },
  chipTextOn: { color: colors.ink }
});
