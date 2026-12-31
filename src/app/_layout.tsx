import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import '@/i18n';
import { ReminderHost } from '@/components/reminders/ReminderHost';
import { useSession } from '@/store/session';
import { colors } from '@/theme/tokens';

export default function RootLayout() {
  const boot = useSession((state) => state.boot);
  const resetForTests = useSession((state) => state.resetForTests);
  const ready = useSession((state) => state.ready);

  useEffect(() => {
    const start = async () => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const reset = new URLSearchParams(window.location.search).get('reset');
        if (reset === '1') await resetForTests();
      }
      await boot();
    };
    start();
  }, [boot, resetForTests]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.ice,
          contentStyle: { backgroundColor: colors.bg }
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <ReminderHost />
    </>
  );
}
