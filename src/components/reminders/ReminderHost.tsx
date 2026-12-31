import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { ReminderItem } from '@/components/reminders/ReminderItem';
import { useResponsive } from '@/hooks/useResponsive';
import { AlertItem, collectDueAlerts, collectWaterAlert, groupAlertsByTime } from '@/lib/alerts';
import { WATER_GOAL } from '@/lib/water';
import { clock, dayKey } from '@/lib/time';
import { startAlertSound, stopAlertSound } from '@/services/alertSound';
import { presentGroupedAlert } from '@/services/notify';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

/** Shows one high-attention grouped alert until the user finishes or reschedules it. */
export function ReminderHost() {
  const { t, i18n } = useTranslation();
  const colors = useColors();
  const { isTablet, contentWidth } = useResponsive();
  const user = useSession((state) => state.user);
  const todos = useSession((state) => state.todos);
  const meetings = useSession((state) => state.meetings);
  const lists = useSession((state) => state.lists);
  const listItems = useSession((state) => state.listItems);
  const day = useSession((state) => state.day);
  const waterSnoozeUntil = useSession((state) => state.waterSnoozeUntil);
  const markTodoDone = useSession((state) => state.markTodoDone);
  const markMeetingDone = useSession((state) => state.markMeetingDone);
  const markListDone = useSession((state) => state.markListDone);
  const addWater = useSession((state) => state.addWater);
  const postponeWater = useSession((state) => state.postponeWater);
  const moveTodo = useSession((state) => state.moveTodo);
  const moveMeeting = useSession((state) => state.moveMeeting);
  const moveList = useSession((state) => state.moveList);
  const [editing, setEditing] = useState<string | null>(null);
  const [nextDate, setNextDate] = useState(dayKey());
  const [nextTime, setNextTime] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [pulse] = useState(() => new Animated.Value(1));
  const announced = useRef('');

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const items = useMemo(() => {
    const activities = collectDueAlerts(todos, meetings, lists, listItems, t('todos'), t('lists'), new Date(now));
    const water = collectWaterAlert(
      day.water,
      waterSnoozeUntil,
      user?.waterStartTime ?? null,
      t('waterReminder'),
      t('waterGlass', { count: day.water + 1, goal: WATER_GOAL }),
      new Date(now)
    );
    return water ? [...activities, water] : activities;
  }, [day.water, listItems, lists, meetings, now, t, todos, user?.waterStartTime, waterSnoozeUntil]);
  const itemKey = items.map((item) => item.id).join('|');
  const open = Boolean(user) && items.length > 0;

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
    const customSound = Boolean(user?.alertSoundUri) && AppState.currentState === 'active';
    const groups = groupAlertsByTime(items);
    Object.entries(groups).forEach(([time, group]) => {
      presentGroupedAlert(
        time,
        group.map((item) => item.title),
        i18n.language === 'es' ? 'es' : 'en',
        !customSound
      );
    });
  }, [i18n.language, itemKey, items, open, user?.alertSoundUri]);

  useEffect(() => {
    if (!open || !user?.alertSoundUri) {
      stopAlertSound();
      return;
    }
    void startAlertSound(user.alertSoundUri, true);
    return () => stopAlertSound();
  }, [open, user?.alertSoundUri]);

  if (!open) return null;

  const groups = groupAlertsByTime(items);

  const markDone = (item: AlertItem) => {
    if (item.kind === 'todo') markTodoDone(item.id);
    else if (item.kind === 'meeting') markMeetingDone(item.id);
    else if (item.kind === 'water') addWater();
    else markListDone(item.id);
  };

  const saveTime = (item: AlertItem) => {
    if (!nextTime) return;
    if (item.kind === 'todo') moveTodo(item.id, nextDate, nextTime);
    else if (item.kind === 'meeting') moveMeeting(item.id, nextDate, nextTime);
    else moveList(item.id, nextDate, nextTime);
    setEditing(null);
  };

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.veil} testID="reminder-overlay">
        <View style={[styles.card, { width: isTablet ? Math.min(contentWidth, 560) : '100%' }]}>
          <Animated.View style={[styles.flash, { opacity: pulse }]} />
          <Animated.Text style={[styles.banner, { opacity: pulse }]}>{t('reminderBanner')}</Animated.Text>
          <Text style={styles.kicker}>
            {items.some((item) => item.kind !== 'water' && item.minutesLeft > 0)
              ? t('reminderSoon', {
                  count: Math.min(...items.filter((item) => item.kind !== 'water').map((item) => item.minutesLeft))
                })
              : t('reminderNow', { time: clock() })}
          </Text>
          {user?.alertSoundUri ? (
            <Text style={styles.kicker} testID="alert-sound-playing">
              {user.alertSoundName}
            </Text>
          ) : null}
          <ScrollView>
            {Object.entries(groups).map(([time, group]) => (
              <View key={time || 'water'}>
                <Text style={[styles.title, { color: colors.ice }]}>
                  {group[0]?.kind === 'water'
                    ? t('water')
                    : group.length > 1
                      ? t('reminderMany', { count: group.length })
                      : t('reminderOne')}
                </Text>
                {group.map((item) => (
                  <ReminderItem
                    key={item.id}
                    item={item}
                    editing={editing === item.id}
                    nextDate={nextDate}
                    nextTime={nextTime}
                    onDone={() => markDone(item)}
                    onLater={() => postponeWater()}
                    onEdit={() => {
                      setEditing(item.id);
                      setNextDate(dayKey());
                      setNextTime(item.time);
                    }}
                    onChangeDate={setNextDate}
                    onChangeTime={setNextTime}
                    onSaveTime={() => saveTime(item)}
                  />
                ))}
              </View>
            ))}
          </ScrollView>
          <Text style={styles.lead}>
            {items.some((item) => item.kind === 'water') && items.every((item) => item.kind === 'water')
              ? t('waterStay')
              : t('reminderStay')}
          </Text>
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
    elevation: 18,
    maxHeight: '88%'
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
  title: { fontSize: 28, marginVertical: 8, fontWeight: '800' },
  lead: { color: '#ffd0d6', marginTop: 8, fontWeight: '600' }
});
