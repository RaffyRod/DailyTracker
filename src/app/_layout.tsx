import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { LogBox, Platform } from 'react-native';
import '@/i18n';
import { BootSkeleton } from '@/components/fx/Skeleton';
import { ReminderHost } from '@/components/reminders/ReminderHost';
import { useSession } from '@/store/session';
import { useColors } from '@/theme/useColors';

void SplashScreen.preventAutoHideAsync();

if (process.env.EXPO_PUBLIC_TEST === '1') {
  LogBox.ignoreAllLogs();
}

export default function RootLayout() {
  const boot = useSession((state) => state.boot);
  const resetForTests = useSession((state) => state.resetForTests);
  const ready = useSession((state) => state.ready);
  const colors = useColors();

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.background = colors.bg;
      document.body.style.background = colors.bg;
      document.body.style.fontFamily = '"Segoe UI", system-ui, sans-serif';
    }
  }, [colors.bg]);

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

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  if (!ready) {
    return (
      <>
        <StatusBar style={colors.light ? 'dark' : 'light'} />
        <BootSkeleton />
      </>
    );
  }

  return (
    <>
      <StatusBar style={colors.light ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.ice,
          contentStyle: { backgroundColor: 'transparent' },
          animation: 'fade'
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <ReminderHost />
    </>
  );
}
