import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/tokens';

const TAB_ORDER = ['index', 'agenda', 'todos', 'habits', 'more'];
const MORE_ROUTES = new Set(['more', 'archive', 'calendars', 'vitacora', 'settings', 'focus']);

type DockRoute = { key: string; name: string };

type DockBarProps = {
  state: { index: number; routes: DockRoute[] };
  descriptors: Record<string, { options: { title?: string; tabBarButtonTestID?: string } }>;
  emitter: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
  };
  navigateToTab: (routeKey: string) => void;
};

/** Glass dock with a lit pill for the active Halo/Nexus tab. */
export function DockBar({ state, descriptors, emitter, navigateToTab }: DockBarProps) {
  const insets = useSafeAreaInsets();
  const visible = TAB_ORDER.map((name) => state.routes.find((route) => route.name === name)).filter(
    (route): route is DockRoute => Boolean(route)
  );
  const current = state.routes[state.index]?.name ?? 'index';
  const bottomGap = Math.max(insets.bottom, 12);

  return (
    <View pointerEvents="box-none" style={[styles.slot, { paddingBottom: bottomGap, minHeight: 72 + bottomGap }]}>
      <View style={styles.dock} collapsable={false}>
        {visible.map((route) => {
          const focused = route.name === 'more' ? MORE_ROUTES.has(current) : current === route.name;
          const options = descriptors[route.key].options;
          const label = typeof options.title === 'string' ? options.title : route.name;
          const testID = options.tabBarButtonTestID;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              testID={testID}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!event.defaultPrevented) navigateToTab(route.key);
              }}
              style={[styles.tab, focused ? styles.tabOn : null]}
            >
              <Text style={[styles.label, focused ? styles.labelOn : null]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: 'transparent',
    zIndex: 20,
    elevation: 20
  },
  dock: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 6,
    borderRadius: 22,
    backgroundColor: 'rgba(8,12,16,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    elevation: 16,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : {}),
    shadowColor: colors.ac,
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 }
  },
  tab: {
    flex: 1,
    height: '100%',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabOn: { backgroundColor: colors.ac },
  label: { color: colors.mist, fontSize: 12 },
  labelOn: { color: colors.ink, fontWeight: '700' }
});
