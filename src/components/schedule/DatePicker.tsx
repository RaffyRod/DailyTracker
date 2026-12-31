import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { dayKey } from '@/lib/time';
import { useColors } from '@/theme/useColors';

type DatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  testID?: string;
};

function shiftDay(day: string, amount: number): string {
  const [year, month, date] = day.split('-').map(Number);
  const next = new Date(year, (month || 1) - 1, (date || 1) + amount);
  return dayKey(next);
}

/** Lets the user pick a calendar day without typing it. */
export function DatePicker({ value, onChange, testID = 'todo-date' }: DatePickerProps) {
  const { t } = useTranslation();
  const colors = useColors();
  const day = value || dayKey();

  return (
    <View style={[styles.wrap, { backgroundColor: colors.field, borderColor: colors.line }]} testID={testID}>
      <Text style={[styles.label, { color: colors.mist }]}>{t('todoDate')}</Text>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('pickDate')}
          testID={`${testID}-prev`}
          onPress={() => onChange(shiftDay(day, -1))}
          style={[styles.nav, { backgroundColor: colors.ghost }]}
        >
          <Text style={[styles.navText, { color: colors.ice }]}>‹</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('todayLabel')}
          testID={`${testID}-today`}
          onPress={() => onChange(dayKey())}
          style={styles.day}
        >
          <Text style={[styles.dayText, { color: colors.ice }]}>{day}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('pickDate')}
          testID={`${testID}-next`}
          onPress={() => onChange(shiftDay(day, 1))}
          style={[styles.nav, { backgroundColor: colors.ghost }]}
        >
          <Text style={[styles.navText, { color: colors.ice }]}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: 8
  },
  label: { fontSize: 12, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nav: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  navText: { fontSize: 22 },
  day: { flex: 1, alignItems: 'center' },
  dayText: { fontSize: 16, fontWeight: '700' }
});
