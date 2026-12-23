import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Swipeable, { SwipeDirection, type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { colors, radius, toneStyles, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { ASSET_SCHEMA, Reminder } from '@/types';
import { markDone } from '@/utils/actions';
import { daysUntil, formatDate, formatINR, relativeLabel, toneForDays } from '@/utils/dates';
import { Icon } from './Icon';
import { IconTile } from './ui';

/**
 * Reminder row. Swipe right to Mark Done, swipe left to Snooze (+1, +3 or +7 days).
 * Tapping the row opens an actions sheet, so every gesture has a button alternative.
 */
export function ReminderRow({ r, swipeable = true }: { r: Reminder; swipeable?: boolean }) {
  const ref = useRef<SwipeableMethods>(null);
  const asset = useOrbitStore((st) => st.assets.find((a) => a.id === r.assetId));
  const open = useUI((st) => st.open);
  const days = daysUntil(r.date);
  const tone = toneStyles[toneForDays(days)];

  const content = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${r.title}, ${formatDate(r.date)}, ${relativeLabel(r.date)}. Opens actions`}
      onPress={() => open({ kind: 'reminderActions', id: r.id })}
      style={styles.row}
    >
      <IconTile name={asset ? ASSET_SCHEMA[asset.type].icon : 'bell'} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={typography.bodyStrong} numberOfLines={1}>{r.title}</Text>
        <Text style={typography.caption} numberOfLines={1}>
          {formatDate(r.date)} · <Text style={{ color: tone.fg, fontWeight: '600' }}>{relativeLabel(r.date)}</Text>
          {r.amount > 0 ? ` · ${formatINR(r.amount)}` : ''}
        </Text>
      </View>
      <Icon name="chevron" size={18} color={colors.muted} />
    </Pressable>
  );

  if (!swipeable || r.done) return content;

  return (
    <Swipeable
      ref={ref}
      friction={2}
      leftThreshold={72}
      rightThreshold={72}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={() => (
        <View style={[styles.action, { backgroundColor: colors.mint, alignItems: 'flex-start', paddingLeft: 16 }]}>
          <Icon name="check" size={20} color={colors.okText} />
          <Text style={[styles.actionText, { color: colors.okText }]}>{r.amount > 0 ? 'Paid' : 'Done'}</Text>
        </View>
      )}
      renderRightActions={() => (
        <View style={[styles.action, { backgroundColor: colors.lavender, alignItems: 'flex-end', paddingRight: 16 }]}>
          <Icon name="snooze" size={20} color={colors.primary} />
          <Text style={[styles.actionText, { color: colors.primary }]}>Snooze</Text>
        </View>
      )}
      onSwipeableOpen={(direction) => {
        ref.current?.close();
        if (direction === SwipeDirection.LEFT) markDone(r.id);
        else open({ kind: 'snooze', id: r.id });
      }}
    >
      <View style={{ backgroundColor: colors.surface }}>{content}</View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: 68 },
  action: { width: 96, justifyContent: 'center', borderRadius: radius.icon, marginVertical: 6 },
  actionText: { fontSize: 12, fontWeight: '600', marginTop: 2 },
});
