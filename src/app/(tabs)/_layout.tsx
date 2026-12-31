import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useResponsive } from '@/hooks/useResponsive';
import { useSession } from '@/store/session';
import { colors } from '@/theme/tokens';

export default function TabsLayout() {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const { isTablet } = useResponsive();
  if (!user) return <Redirect href="/" />;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ice,
        tabBarStyle: {
          backgroundColor: '#0b1218',
          borderTopColor: colors.line,
          height: isTablet ? 72 : 60
        },
        tabBarLabelStyle: { fontSize: isTablet ? 14 : 12 },
        tabBarActiveTintColor: colors.ac,
        tabBarInactiveTintColor: colors.mist
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('today'), tabBarButtonTestID: 'tab-today' }} />
      <Tabs.Screen name="agenda" options={{ title: t('agenda'), tabBarButtonTestID: 'tab-agenda' }} />
      <Tabs.Screen name="todos" options={{ title: t('todos'), tabBarButtonTestID: 'tab-todos' }} />
      <Tabs.Screen name="habits" options={{ title: t('habits'), tabBarButtonTestID: 'tab-habits' }} />
      <Tabs.Screen name="more" options={{ title: t('more'), tabBarButtonTestID: 'tab-more' }} />
      <Tabs.Screen name="archive" options={{ href: null, title: t('archive') }} />
      <Tabs.Screen name="calendars" options={{ href: null, title: t('calendars') }} />
      <Tabs.Screen name="settings" options={{ href: null, title: t('settings') }} />
      <Tabs.Screen name="focus" options={{ href: null, title: t('focus') }} />
    </Tabs>
  );
}
