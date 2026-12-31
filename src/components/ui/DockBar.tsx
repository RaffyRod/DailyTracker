import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/theme/useColors';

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

/** Glass dock with a lit pill for the active tab. */
export function DockBar({ state, descriptors, emitter, navigateToTab }: DockBarProps) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const visible = TAB_ORDER.map((name) => state.routes.find((route) => route.name === name)).filter(
    (route): route is DockRoute => Boolean(route)
  );
  const current = state.routes[state.index]?.name ?? 'index';
  const bottomGap = Math.max(insets.bottom, 12);

  return (
    <View pointerEvents="box-none" style={[styles.slot, { paddingBottom: bottomGap, minHeight: 72 + bottomGap }]}>
      <View
        style={[
          styles.dock,
          {
            backgroundColor: colors.glassFill,
            borderColor: colors.glassBorder,
            shadowColor: colors.ac
          }
        ]}
        collapsable={false}
      >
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
              style={[styles.tab, focused ? { backgroundColor: colors.ac } : null]}
            >
              <Text
                style={[styles.label, { color: focused ? colors.ink : colors.mist }, focused ? styles.labelOn : null]}
              >
                {label}
              </Text>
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
    borderWidth: 1,
    elevation: 16,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : {}),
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
  label: { fontSize: 12 },
  labelOn: { fontWeight: '700' }
});
