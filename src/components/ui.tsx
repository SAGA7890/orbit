import { useRouter } from 'expo-router';
import React, { Children, ReactNode } from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { card as cardBase, colors, layout, radius, Tone, toneStyles, typography } from '@/constants/theme';
import { Icon, IconKey } from './Icon';

export function Screen({ children, tab = false }: { children: ReactNode; tab?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: (tab ? 130 : 32) + insets.bottom }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

export function IconButton({ name, label, onPress, bordered = false, color = colors.text }: { name: IconKey; label: string; onPress: () => void; bordered?: boolean; color?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [s.iconBtn, bordered && s.iconBtnBordered, pressed && { opacity: 0.6 }]}
    >
      <Icon name={name} size={20} color={color} />
    </Pressable>
  );
}

export function Header({ title, subtitle, back = false, right }: { title: string; subtitle?: string; back?: boolean; right?: ReactNode }) {
  const router = useRouter();
  return (
    <View style={s.header}>
      {back ? <IconButton name="back" label="Back" bordered onPress={() => router.back()} /> : null}
      <View style={{ flex: 1 }}>
        {subtitle ? <Text style={typography.caption}>{subtitle}</Text> : null}
        <Text style={typography.heading} numberOfLines={1}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function Card({ children, style, onPress, accessibilityLabel }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string }) {
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [cardBase, s.cardGap, style, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[cardBase, s.cardGap, style]}>{children}</View>;
}

/** A card of rows separated by hairlines. */
export function ListCard({ children }: { children: ReactNode }) {
  const items = Children.toArray(children);
  return (
    <View style={[cardBase, s.cardGap, { paddingVertical: 2, paddingHorizontal: 16 }]}>
      {items.map((c, i) => (
        <View key={i} style={i < items.length - 1 ? s.divider : undefined}>{c}</View>
      ))}
    </View>
  );
}

export function Button({ label, onPress, variant = 'primary', icon, full = false, style, disabled = false }: { label: string; onPress: () => void; variant?: 'primary' | 'soft' | 'danger'; icon?: IconKey; full?: boolean; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  const fg = variant === 'primary' ? '#FFFFFF' : variant === 'soft' ? colors.primary : colors.alert;
  const bg = variant === 'primary' ? colors.primary : variant === 'soft' ? colors.lavender : colors.alertBg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, full && { alignSelf: 'stretch' }, style]}
    >
      {icon ? <Icon name={icon} size={18} color={fg} /> : null}
      <Text style={[typography.button, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
    >
      <Text style={[typography.captionStrong, { fontSize: 14, color: active ? '#FFFFFF' : colors.muted }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginVertical: 12, flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
      {children}
    </ScrollView>
  );
}

export function Pill({ label, tone }: { label: string; tone: Tone }) {
  const t = toneStyles[tone];
  return (
    <View style={{ backgroundColor: t.bg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill }}>
      <Text style={{ color: t.fg, fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export function IconTile({ name, size = layout.iconTile }: { name: IconKey; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: radius.icon, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={Math.round(size * 0.5)} color={colors.primary} />
    </View>
  );
}

export function ListRow({ icon, title, subtitle, right, onPress, chevron = true }: { icon: IconKey; title: string; subtitle?: ReactNode; right?: ReactNode; onPress?: () => void; chevron?: boolean }) {
  const body = (
    <View style={s.row}>
      <IconTile name={icon} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={typography.bodyStrong} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={typography.caption} numberOfLines={2}>{subtitle}</Text> : null}
      </View>
      {right}
      {onPress && chevron ? <Icon name="chevron" size={18} color={colors.muted} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      {body}
    </Pressable>
  );
}

export function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={s.section}>
      <Text style={typography.section}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} style={{ minHeight: layout.touch, justifyContent: 'center', paddingLeft: 12 }}>
          <Text style={[typography.bodyStrong, { color: colors.primary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Empty({ title, message }: { title: string; message?: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 10 }}>
      <Text style={[typography.headline, { textAlign: 'center' }]}>{title}</Text>
      {message ? <Text style={[typography.caption, { textAlign: 'center', marginTop: 4 }]}>{message}</Text> : null}
    </View>
  );
}

export function ProgressBar({ pct, color = colors.primary }: { pct: number; color?: string }) {
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.lavender, overflow: 'hidden', marginVertical: 6 }}>
      <View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: 8, borderRadius: 4, backgroundColor: color }} />
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, minHeight: 56 },
  iconBtn: { width: layout.touch, height: layout.touch, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center' },
  iconBtnBordered: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  cardGap: { marginBottom: 12 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: colors.border },
  btn: { minHeight: layout.touch, borderRadius: radius.control, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 8 },
});
