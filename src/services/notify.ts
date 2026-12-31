import { Platform } from 'react-native';
import {
  AndroidImportance,
  AndroidNotificationPriority,
  AndroidNotificationVisibility,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler
} from 'expo-notifications';

const CHANNEL_ID = 'daily-alerts';

if (Platform.OS !== 'web') {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      priority: AndroidNotificationPriority.MAX
    })
  });
}

/** Asks for notification permission and creates a high-priority Android channel. */
export async function prepareNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  await requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true, allowCriticalAlerts: true }
  });
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(CHANNEL_ID, {
      name: 'DailyTracker',
      importance: AndroidImportance.MAX,
      vibrationPattern: [0, 700, 180, 700, 180, 900],
      enableVibrate: true,
      enableLights: true,
      lightColor: '#FF3B5C',
      bypassDnd: true,
      lockscreenVisibility: AndroidNotificationVisibility.PUBLIC
    });
  }
}

/** Fires one notable notification for every item that shares the same hour. */
export async function presentGroupedAlert(
  time: string,
  titles: string[],
  language: 'en' | 'es',
  playSystemSound = true
): Promise<void> {
  if (Platform.OS === 'web') return;
  const title =
    language === 'es'
      ? `ATENCIÓN · ${titles.length} cosas a las ${time}`
      : `ATTENTION · ${titles.length} things at ${time}`;
  await scheduleNotificationAsync({
    content: {
      title,
      body: titles.join('\n'),
      sound: playSystemSound,
      vibrate: [0, 700, 180, 700, 180, 900],
      sticky: true,
      priority: AndroidNotificationPriority.MAX,
      color: '#FF3B5C',
      threadIdentifier: `slot-${time}`
    },
    trigger: null
  });
}
