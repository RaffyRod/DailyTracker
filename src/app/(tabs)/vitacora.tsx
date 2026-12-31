import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Glass, Kicker, Lead, Row, Screen, Title } from '@/components/ui';
import { buildDaySnapshot, buildVitacora } from '@/lib/dayView';
import { clock } from '@/lib/time';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

export default function VitacoraScreen() {
  const { t } = useTranslation();
  const colors = useColors();
  const meetings = useSession((state) => state.meetings);
  const todos = useSession((state) => state.todos);
  const lists = useSession((state) => state.lists);
  const listItems = useSession((state) => state.listItems);
  const habits = useSession((state) => state.habits);
  const archive = useSession((state) => state.archive);
  const stats = useSession((state) => state.stats);
  const snapshot = buildDaySnapshot(meetings, todos, lists, listItems, habits, {
    pending: t('pending'),
    taken: t('taken'),
    skipped: t('skipped'),
    todos: t('todos'),
    lists: t('lists'),
    habits: t('habits')
  });
  const lines = buildVitacora(snapshot, archive, t('nowMark'), t('done'), t('pending'));

  return (
    <Screen>
      <Kicker>{t('vitacora')}</Kicker>
      <Title>
        {t('vitacora')} · {stats.day}%
      </Title>
      <Lead>{t('vitacoraLead', { time: clock() })}</Lead>
      <Glass>
        {lines.length === 0 ? <Lead>{t('emptyVitacora')}</Lead> : null}
        {lines.map((line, index) => (
          <View key={line.id} testID={`vitacora-${line.id}`}>
            {line.id === 'now-marker' ? (
              <Text style={[styles.now, { color: colors.ac }]}>
                {line.title} · {line.meta}
              </Text>
            ) : (
              <Row title={line.title} meta={line.meta} done={line.done} divided={index > 0} />
            )}
          </View>
        ))}
      </Glass>
    </Screen>
  );
}

const styles = StyleSheet.create({
  now: {
    fontWeight: '700',
    letterSpacing: 0.6,
    paddingVertical: 10
  }
});
