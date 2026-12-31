import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { BootSkeleton } from '@/components/fx/Skeleton';
import { DockBar } from '@/components/ui/DockBar';
import { useSession } from '@/store/session';

export default function TabsLayout() {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const hydrating = useSession((state) => state.hydrating);
  if (!user) return <Redirect href="/" />;
  if (hydrating) return <BootSkeleton />;

  return (
    <Tabs
      tabBar={(props) => <DockBar {...props} />}
      screenOptions={{
        headerShown: false,
        freezeOnBlur: true,
        lazy: true
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('today'), tabBarButtonTestID: 'tab-today' }} />
      <Tabs.Screen name="agenda" options={{ title: t('agenda'), tabBarButtonTestID: 'tab-agenda' }} />
      <Tabs.Screen name="todos" options={{ title: t('todos'), tabBarButtonTestID: 'tab-todos' }} />
      <Tabs.Screen name="habits" options={{ title: t('habits'), tabBarButtonTestID: 'tab-habits' }} />
      <Tabs.Screen name="more" options={{ title: t('more'), tabBarButtonTestID: 'tab-more' }} />
      <Tabs.Screen name="archive" options={{ href: null, title: t('archive') }} />
      <Tabs.Screen name="calendars" options={{ href: null, title: t('calendars') }} />
      <Tabs.Screen name="vitacora" options={{ href: null, title: t('vitacora') }} />
      <Tabs.Screen name="settings" options={{ href: null, title: t('settings') }} />
      <Tabs.Screen name="focus" options={{ href: null, title: t('focus') }} />
    </Tabs>
  );
}
