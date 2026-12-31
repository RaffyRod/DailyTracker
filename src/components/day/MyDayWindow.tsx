import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DaySection } from '@/components/day/DaySection';
import { Button, Kicker, Lead, Title } from '@/components/ui';
import { buildDaySnapshot } from '@/lib/dayView';
import { formatDayHeading } from '@/lib/time';
import { useResponsive } from '@/hooks/useResponsive';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

export function MyDayWindow({
  visible,
  onClose,
  onOpenLog
}: {
  visible: boolean;
  onClose: () => void;
  onOpenLog: () => void;
}) {
  const { t, i18n } = useTranslation();
  const colors = useColors();
  const { isTablet, contentWidth } = useResponsive();
  const meetings = useSession((state) => state.meetings);
  const todos = useSession((state) => state.todos);
  const lists = useSession((state) => state.lists);
  const listItems = useSession((state) => state.listItems);
  const habits = useSession((state) => state.habits);
  const day = useSession((state) => state.day);
  const stats = useSession((state) => state.stats);
  const snapshot = buildDaySnapshot(meetings, todos, lists, listItems, habits, {
    pending: t('pending'),
    taken: t('taken'),
    skipped: t('skipped'),
    todos: t('todos'),
    lists: t('lists'),
    habits: t('habits')
  });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.veil} testID="my-day-window">
        <View
          style={[
            styles.card,
            {
              width: isTablet ? Math.min(contentWidth, 640) : '100%',
              backgroundColor: colors.bg,
              borderColor: colors.line
            }
          ]}
        >
          <Kicker>{formatDayHeading(i18n.language)}</Kicker>
          <Title>{t('myDay')}</Title>
          <Lead>{t('myDayLead', { day: stats.day, water: day.water, focus: day.focus })}</Lead>
          <ScrollView>
            <DaySection
              title={t('calendars')}
              empty={t('noMeetings')}
              lines={snapshot.meetings}
              prefix="myday-meeting"
            />
            <DaySection title={t('todos')} empty={t('emptyTodos')} lines={snapshot.todos} prefix="myday-todo" />
            <DaySection title={t('lists')} empty={t('emptyLists')} lines={snapshot.lists} prefix="myday-list" />
            <DaySection title={t('habits')} empty={t('emptyHabits')} lines={snapshot.habits} prefix="myday-habit" />
          </ScrollView>
          <Button label={t('openVitacora')} testID="my-day-vitacora" onPress={onOpenLog} />
          <Button label={t('close')} tone="ghost" testID="my-day-close" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  veil: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16
  },
  card: {
    maxHeight: '90%',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1
  }
});
