import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { clock } from '@/lib/time';
import { useColors } from '@/theme/useColors';

const HOURS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'));
const QUICK_MINUTES = ['00', '15', '30', '45'];
const ITEM_HEIGHT = 44;
const WHEEL_HEIGHT = 132;

type ClockPickerProps = {
  value: string;
  onChange: (value: string) => void;
  testID?: string;
  primeEmpty?: boolean;
  onCommit?: (value: string) => void;
};

type ClockWheelProps = {
  values: string[];
  selected: string;
  testID: string;
  prefix: 'clock-hour' | 'clock-minute';
  onSelect: (value: string) => void;
};

/** Scrolls a compact wheel so any hour or minute can be chosen. */
function ClockWheel({ values, selected, testID, prefix, onSelect }: ClockWheelProps) {
  const colors = useColors();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const fromScroll = useRef(false);
  const selectedIndex = Math.max(0, values.indexOf(selected));

  const scrollToIndex = (index: number, animated: boolean) => {
    scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated });
  };

  useEffect(() => {
    if (fromScroll.current) {
      fromScroll.current = false;
      return;
    }
    const frame = requestAnimationFrame(() => scrollToIndex(selectedIndex, false));
    return () => cancelAnimationFrame(frame);
  }, [selectedIndex]);

  const selectFromOffset = (offsetY: number) => {
    const index = Math.max(0, Math.min(values.length - 1, Math.round(offsetY / ITEM_HEIGHT)));
    const next = values[index];
    if (next === selected) {
      scrollToIndex(index, true);
      return;
    }
    fromScroll.current = true;
    onSelect(next);
    scrollToIndex(index, true);
  };

  return (
    <View style={styles.wheel} testID={testID}>
      <View pointerEvents="none" style={[styles.band, { borderColor: colors.line }]} />
      <ScrollView
        ref={scrollRef}
        style={styles.scroller}
        contentContainerStyle={styles.scrollerContent}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(event: NativeSyntheticEvent<NativeScrollEvent>) =>
          selectFromOffset(event.nativeEvent.contentOffset.y)
        }
        onScrollEndDrag={(event: NativeSyntheticEvent<NativeScrollEvent>) =>
          selectFromOffset(event.nativeEvent.contentOffset.y)
        }
      >
        {values.map((item, index) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityLabel={item}
            testID={`${prefix}-${item}`}
            onPress={() => {
              onSelect(item);
              scrollToIndex(index, true);
            }}
            style={styles.item}
          >
            <Text
              style={[
                styles.itemText,
                { color: item === selected ? colors.ice : colors.mist },
                item === selected ? styles.itemTextOn : null
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

/** Lets the user pick a time from a compact clock instead of typing HH:mm. */
export function ClockPicker({ value, onChange, testID = 'todo-time', primeEmpty = true, onCommit }: ClockPickerProps) {
  const { t } = useTranslation();
  const colors = useColors();
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState(value || clock());
  const [hour, minute] = draft.split(':');

  const commitDraft = (next: string) => {
    setDraft(next);
    onChange(next);
  };

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('pickTime')}
        testID={testID}
        onPress={() => {
          const next = value || clock();
          setDraft(next);
          if (!value && primeEmpty) onChange(next);
          setVisible(true);
        }}
        style={[styles.trigger, { backgroundColor: colors.field, borderColor: colors.line }]}
      >
        <Text style={[styles.label, { color: colors.mist }]}>{t('todoTime')}</Text>
        <Text style={[styles.value, { color: colors.ice }]}>{value || t('pickTime')}</Text>
      </Pressable>
      {visible ? (
        <Modal visible transparent animationType="fade">
          <View style={styles.veil}>
            <View style={[styles.card, { backgroundColor: colors.bg, borderColor: colors.line }]} testID="clock-picker">
              <Text style={[styles.title, { color: colors.ice }]}>{t('pickTime')}</Text>
              <Text style={[styles.preview, { color: colors.ac }]}>
                {hour}:{minute}
              </Text>
              <View style={styles.wheels}>
                <View style={styles.wheelBlock}>
                  <Text style={[styles.wheelLabel, { color: colors.mist }]}>{t('clockHour')}</Text>
                  <ClockWheel
                    values={HOURS}
                    selected={hour}
                    testID="clock-hour-wheel"
                    prefix="clock-hour"
                    onSelect={(nextHour) => commitDraft(`${nextHour}:${minute || '00'}`)}
                  />
                </View>
                <Text style={[styles.colon, { color: colors.mist }]}>:</Text>
                <View style={styles.wheelBlock}>
                  <Text style={[styles.wheelLabel, { color: colors.mist }]}>{t('clockMinute')}</Text>
                  <ClockWheel
                    values={MINUTES}
                    selected={minute}
                    testID="clock-minute-wheel"
                    prefix="clock-minute"
                    onSelect={(nextMinute) => commitDraft(`${hour || '00'}:${nextMinute}`)}
                  />
                </View>
              </View>
              <View style={styles.quick}>
                {QUICK_MINUTES.map((item) => (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityLabel={item}
                    testID={`clock-quick-${item}`}
                    onPress={() => commitDraft(`${hour || '00'}:${item}`)}
                    style={[
                      styles.quickChip,
                      { borderColor: colors.line },
                      item === minute ? { backgroundColor: colors.ac, borderColor: colors.ac } : null
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickText,
                        { color: item === minute ? colors.ink : colors.ice },
                        item === minute ? styles.quickTextOn : null
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Button
                label={t('save')}
                testID="clock-save"
                onPress={() => {
                  const next = draft || value || clock();
                  if (!value || next !== value) onChange(next);
                  onCommit?.(next);
                  setVisible(false);
                }}
              />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: 8
  },
  label: { fontSize: 12, marginBottom: 4 },
  value: { fontSize: 16 },
  veil: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 18 },
  card: {
    borderRadius: 24,
    padding: 16,
    borderWidth: 1
  },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  preview: { fontSize: 40, fontWeight: '700', textAlign: 'center', marginBottom: 12 },
  wheels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 },
  wheelBlock: { alignItems: 'center', gap: 6 },
  wheelLabel: { fontSize: 12 },
  wheel: {
    width: 88,
    height: WHEEL_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)'
  },
  band: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: ITEM_HEIGHT,
    height: ITEM_HEIGHT,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    zIndex: 1
  },
  scroller: { height: WHEEL_HEIGHT },
  scrollerContent: { paddingVertical: ITEM_HEIGHT },
  item: { height: ITEM_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 22 },
  itemTextOn: { fontWeight: '700' },
  colon: { fontSize: 28, marginTop: 18 },
  quick: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 14 },
  quickChip: {
    minWidth: 48,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  quickText: { fontSize: 14 },
  quickTextOn: { fontWeight: '700' }
});
