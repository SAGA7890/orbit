import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Icon, IconKey } from '@/components/Icon';
import { ReminderRow } from '@/components/ReminderRow';
import { Button, Card, Chip, ChipRow, Empty, IconButton, IconTile, ListCard, ProgressBar, Screen, SectionHeader } from '@/components/ui';
import { colors, radius, typography } from '@/constants/theme';
import { computeHealth, getMonthDue, getMonthSpent, getOpenReminders, useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { ASSET_SCHEMA, Category } from '@/types';
import { markDone } from '@/utils/actions';
import { daysUntil, formatDate, formatINR, todayISO } from '@/utils/dates';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function CountdownRing({ days }: { days: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const progress = Math.max(0.03, Math.min(1, 1 - days / 30));
  return (
    <View style={{ width: 80, height: 80 }}>
      <Svg width={80} height={80} viewBox="0 0 80 80">
        <Circle cx={40} cy={40} r={r} stroke="#FFFFFF" strokeWidth={6} fill="none" />
        <Circle cx={40} cy={40} r={r} stroke={colors.primary} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${progress * c} ${c}`} rotation={-90} origin="40, 40" />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ fontSize: Math.abs(days) > 99 ? 16 : 24, lineHeight: 28, fontWeight: '700', color: colors.text }}>{Math.abs(days)}</Text>
        <Text style={{ fontSize: 11, color: colors.muted }}>{days < 0 ? 'days late' : days === 1 ? 'day' : 'days'}</Text>
      </View>
    </View>
  );
}

const CATEGORY_TILES: { label: Category; icon: IconKey }[] = [
  { label: 'Home', icon: 'plug' },
  { label: 'Vehicle', icon: 'car' },
  { label: 'Finance', icon: 'bank' },
];

export default function Home() {
  const router = useRouter();
  const name = useOrbitStore((s) => s.name);
  const rem = useOrbitStore((s) => s.rem);
  const assets = useOrbitStore((s) => s.assets);
  const expenses = useOrbitStore((s) => s.expenses);
  const open = useUI((s) => s.open);

  const openRem = useMemo(() => getOpenReminders(rem), [rem]);
  const next = openRem[0];
  const health = useMemo(() => computeHealth(rem), [rem]);
  const spent = useMemo(() => getMonthSpent(expenses), [expenses]);
  const due = useMemo(() => getMonthDue(rem), [rem]);
  const overdue = openRem.filter((r) => daysUntil(r.date) < 0).length;
  const counts = useMemo(() => {
    const c: Record<string, number> = { Home: 0, Vehicle: 0, Finance: 0 };
    assets.forEach((a) => { c[ASSET_SCHEMA[a.type].group] += 1; });
    return c;
  }, [assets]);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const dateLabel = `${DAY_NAMES[now.getDay()]}, ${now.getDate()} ${MONTH_NAMES[now.getMonth()]}`;
  const days = next ? daysUntil(next.date) : 0;
  const healthText = health >= 85 ? 'Running smoothly' : health >= 60 ? 'A few things need attention' : 'Action required';

  return (
    <Screen tab>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text style={typography.caption}>{dateLabel}</Text>
          <Text style={typography.title} numberOfLines={1}>Good {greeting}, {name}</Text>
        </View>
        <IconButton name="bell" label="Notifications" onPress={() => router.push('/notifications')} />
        <IconButton name="user" label="Profile" onPress={() => router.navigate('/(tabs)/profile')} />
      </View>

      {next ? (
        <LinearGradient colors={[colors.lavender, '#FFFFFF']} start={{ x: 0.1, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.hero}>
          <Svg width={220} height={220} viewBox="0 0 220 220" style={styles.rings} pointerEvents="none">
            <Circle cx={110} cy={110} r={100} fill="none" stroke={colors.orbit} strokeWidth={1.5} />
            <Circle cx={110} cy={110} r={68} fill="none" stroke={colors.orbit} strokeWidth={1.5} />
            <Circle cx={40} cy={80} r={5} fill="#6FCDA6" />
          </Svg>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[typography.overline, { color: colors.primary }]}>Next up</Text>
              <Text style={[typography.headline, { fontSize: 21, lineHeight: 27, marginTop: 6, marginBottom: 4 }]}>{next.title}</Text>
              <Text style={typography.caption}>{formatDate(next.date)}{next.amount > 0 ? ` · ${formatINR(next.amount)}` : ''}</Text>
            </View>
            <CountdownRing days={days} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <Button label={next.amount > 0 ? 'Mark paid' : 'Mark done'} style={{ flex: 1 }} onPress={() => markDone(next.id)} />
            <Button label="Snooze" variant="soft" onPress={() => open({ kind: 'snooze', id: next.id })} />
          </View>
        </LinearGradient>
      ) : (
        <Card><Empty title="You are all caught up" message="No open reminders. Add one with Quick Add." /></Card>
      )}

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={typography.overline}>This month</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push('/expenses')} style={{ minHeight: 32, justifyContent: 'center' }}>
            <Text style={[typography.bodyStrong, { color: colors.primary }]}>Expenses</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', gap: 24, marginTop: 4 }}>
          <View>
            <Text style={{ fontSize: 26, fontWeight: '700', color: colors.text }}>{formatINR(spent)}</Text>
            <Text style={typography.caption}>spent</Text>
          </View>
          <View>
            <Text style={{ fontSize: 26, fontWeight: '700', color: colors.primary }}>{formatINR(due)}</Text>
            <Text style={typography.caption}>still due</Text>
          </View>
        </View>
        <ProgressBar pct={spent + due > 0 ? Math.round((spent / (spent + due)) * 100) : 0} />
      </Card>

      <Card style={{ backgroundColor: colors.mint, borderColor: colors.mint, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Text style={{ fontSize: 34, fontWeight: '700', width: 64, textAlign: 'center', color: colors.text }}>{health}</Text>
        <View style={{ flex: 1 }}>
          <Text style={typography.bodyStrong}>Maintenance health</Text>
          <Text style={[typography.caption, { color: colors.okText }]}>{healthText} · {overdue} overdue</Text>
        </View>
      </Card>

      <SectionHeader title="Upcoming" actionLabel="See all" onAction={() => router.navigate('/(tabs)/reminders')} />
      {openRem.length ? (
        <ListCard>{openRem.slice(0, 4).map((r) => <ReminderRow key={r.id} r={r} />)}</ListCard>
      ) : (
        <Card><Empty title="Nothing upcoming" /></Card>
      )}

      <SectionHeader title="Categories" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {CATEGORY_TILES.map((t) => (
          <Pressable
            key={t.label}
            accessibilityRole="button"
            accessibilityLabel={`${t.label}, ${counts[t.label]} assets`}
            onPress={() => router.navigate({ pathname: '/(tabs)/assets', params: { cat: t.label, t: String(Date.now()) } })}
            style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]}
          >
            <IconTile name={t.icon} />
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 8 }}>{counts[t.label]}</Text>
            <Text style={typography.caption}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      <ChipRow>
        <Chip label="Documents & warranties" active={false} onPress={() => router.push('/documents')} />
        <Chip label="Notifications" active={false} onPress={() => router.push('/notifications')} />
        <Chip label="Settings" active={false} onPress={() => router.push('/settings')} />
      </ChipRow>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 16, minHeight: 56 },
  hero: { borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 12, overflow: 'hidden' },
  rings: { position: 'absolute', right: -60, top: -60 },
  tile: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.tile, paddingVertical: 14, alignItems: 'center' },
});
