import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { ReminderItem } from '@/components/reminders/ReminderItem';
import { useResponsive } from '@/hooks/useResponsive';
import { collectDueAlerts, groupAlertsByTime } from '@/lib/alerts';
import { clock } from '@/lib/time';
import { presentGroupedAlert } from '@/services/notify';
import { useSession } from '@/store/session';
import { colors } from '@/theme/tokens';

const REPEAT_MS = process.env.EXPO_PUBLIC_TEST === '1' ? 2500 : 60000;

/** Shows a high-attention grouped alert until the user finishes or reschedules it. */
export function ReminderHost() {
  const { t, i18n } = useTranslation();
  const { isTablet, contentWidth } = useResponsive();
  const { user, todos, meetings, markTodoDone, markMeetingDone, moveTodo, moveMeeting } = useSession();
  const [editing, setEditing] = useState<string | null>(null);
  const [nextTime, setNextTime] = useState('');
  const [snoozedUntil, setSnoozedUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [pulse] = useState(() => new Animated.Value(1));
  const announced = useRef('');

  const items = useMemo(() => collectDueAlerts(todos, meetings, t('todos')), [meetings, t, todos]);
  const itemKey = items.map((item) => item.id).join('|');
  const [seenKey, setSeenKey] = useState(itemKey);
  if (itemKey !== seenKey) {
    setSeenKey(itemKey);
    setSnoozedUntil(0);
  }

  const open = Boolean(user) && items.length > 0 && now >= snoozedUntil;

  useEffect(() => {
    if (!snoozedUntil) return;
    const delay = Math.max(0, snoozedUntil - Date.now());
    const timer = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(timer);
  }, [snoozedUntil]);

  useEffect(() => {
    if (!open) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.35, duration: 420, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 420, useNativeDriver: true })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [open, pulse]);

  useEffect(() => {
    if (!open || announced.current === itemKey) return;
    announced.current = itemKey;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    const groups = groupAlertsByTime(items);
    Object.entries(groups).forEach(([time, group]) => {
      presentGroupedAlert(
        time,
        group.map((item) => item.title),
        i18n.language === 'es' ? 'es' : 'en'
      );
    });
  }, [i18n.language, itemKey, items, open]);

  if (!open) return null;

  const groups = groupAlertsByTime(items);

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.veil} testID="reminder-overlay">
        <View style={[styles.card, { width: isTablet ? Math.min(contentWidth, 560) : '100%' }]}>
          <Animated.View style={[styles.flash, { opacity: pulse }]} />
          <Animated.Text style={[styles.banner, { opacity: pulse }]}>{t('reminderBanner')}</Animated.Text>
          <Text style={styles.kicker}>{t('reminderNow', { time: clock() })}</Text>
          {Object.entries(groups).map(([time, group]) => (
            <View key={time}>
              <Text style={styles.title}>
                {group.length > 1 ? t('reminderMany', { count: group.length }) : t('reminderOne')}
              </Text>
              {group.map((item) => (
                <ReminderItem
                  key={item.id}
                  item={item}
                  editing={editing === item.id}
                  nextTime={nextTime}
                  onDone={() => (item.kind === 'todo' ? markTodoDone(item.id) : markMeetingDone(item.id))}
                  onEdit={() => {
                    setEditing(item.id);
                    setNextTime(item.time);
                  }}
                  onChangeTime={setNextTime}
                  onSaveTime={() => {
                    if (item.kind === 'todo') moveTodo(item.id, nextTime);
                    else moveMeeting(item.id, nextTime);
                    setEditing(null);
                  }}
                />
              ))}
            </View>
          ))}
          <Text style={styles.lead}>{t('reminderStay')}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('openList')}
            testID="reminder-ack"
            onPress={() => {
              const until = Date.now() + REPEAT_MS;
              setSnoozedUntil(until);
              setNow(Date.now());
            }}
          >
            <Text style={styles.ack}>{t('openList')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  veil: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18
  },
  card: {
    backgroundColor: '#18060a',
    borderRadius: 24,
    padding: 18,
    borderWidth: 3,
    borderColor: '#ff3b5c',
    shadowColor: '#ff3b5c',
    shadowOpacity: 0.95,
    shadowRadius: 28,
    elevation: 18
  },
  flash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: '#ff3b5c',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22
  },
  banner: {
    color: '#fff',
    backgroundColor: '#ff3b5c',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    fontWeight: '900',
    letterSpacing: 1.4,
    marginBottom: 10,
    marginTop: 8,
    fontSize: 13
  },
  kicker: { color: '#ffd0d6', letterSpacing: 1.2, textTransform: 'uppercase', fontSize: 12 },
  title: { color: colors.ice, fontSize: 28, marginVertical: 8, fontWeight: '800' },
  lead: { color: '#ffd0d6', marginTop: 8, fontWeight: '600' },
  ack: { color: colors.ac, marginTop: 12, textAlign: 'center', fontWeight: '700' }
});
