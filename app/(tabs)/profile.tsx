import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Header, ListCard, ListRow, Screen } from '@/components/ui';
import { colors, radius, typography } from '@/constants/theme';
import { getMonthSpent, getOpenReminders, useOrbitStore } from '@/store/useOrbitStore';
import { formatINR } from '@/utils/dates';

export default function Profile() {
  const router = useRouter();
  const name = useOrbitStore((s) => s.name);
  const assets = useOrbitStore((s) => s.assets);
  const rem = useOrbitStore((s) => s.rem);
  const expenses = useOrbitStore((s) => s.expenses);

  return (
    <Screen tab>
      <Header title="Profile" />
      <LinearGradient colors={[colors.lavender, '#FFFFFF']} start={{ x: 0.1, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 26, fontWeight: '700', color: colors.primary }}>{name.slice(0, 1).toUpperCase() || 'O'}</Text>
        </View>
        <Text style={[typography.section, { marginTop: 10 }]}>{name}</Text>
        <Text style={[typography.caption, { textAlign: 'center' }]}>
          {assets.length} assets · {getOpenReminders(rem).length} open reminders · {formatINR(getMonthSpent(expenses))} this month
        </Text>
      </LinearGradient>
      <ListCard>
        <ListRow icon="wallet" title="Expenses & payments" onPress={() => router.push('/expenses')} />
        <ListRow icon="file" title="Documents & warranties" onPress={() => router.push('/documents')} />
        <ListRow icon="bell" title="Notifications" onPress={() => router.push('/notifications')} />
        <ListRow icon="settings" title="Settings" onPress={() => router.push('/settings')} />
      </ListCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, padding: 20, alignItems: 'center', marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
});
