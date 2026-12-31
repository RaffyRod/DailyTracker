import { StyleSheet, Text } from 'react-native';
import { Glass, Lead, Row } from '@/components/ui';
import { DayLine } from '@/lib/dayView';
import { useColors } from '@/theme/useColors';

export function DaySection({
  title,
  empty,
  lines,
  prefix
}: {
  title: string;
  empty: string;
  lines: DayLine[];
  prefix: string;
}) {
  const colors = useColors();
  return (
    <Glass>
      <Text style={[styles.section, { color: colors.ice }]}>{title}</Text>
      {lines.length === 0 ? <Lead>{empty}</Lead> : null}
      {lines.map((line, index) => (
        <Row
          key={line.id}
          title={line.title}
          meta={line.meta}
          done={line.done}
          divided={index > 0}
          testID={`${prefix}-${line.id}`}
        />
      ))}
    </Glass>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 18, marginBottom: 8, fontWeight: '400' }
});
