import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card, Empty, Header, IconButton, ListCard, ListRow, ProgressBar, Screen, SectionHeader } from '@/components/ui';
import { colors, radius, typography } from '@/constants/theme';
import { getMonthDue, getMonthSpent, useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { CATEGORIES } from '@/types';
import { currentMonthKey, formatDate, formatINR, monthKey } from '@/utils/dates';

export default function Expenses() {
  const expenses = useOrbitStore((s) => s.expenses);
  const rem = useOrbitStore((s) => s.rem);
  const deleteExpense = useOrbitStore((s) => s.deleteExpense);
  const open = useUI((s) => s.open);

  const month = useMemo(() => expenses.filter((e) => monthKey(e.date) === currentMonthKey()), [expenses]);
  const total = getMonthSpent(expenses);
  const sorted = useMemo(() => [...expenses].sort((a, b) => (a.date < b.date ? 1 : -1)), [expenses]);

  return (
    <Screen>
      <Header title="Expenses" back right={<IconButton name="plus" label="Record expense" bordered onPress={() => open({ kind: 'expense' })} />} />
      <LinearGradient colors={[colors.lavender, '#FFFFFF']} start={{ x: 0.1, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 12 }}>
        <Text style={typography.overline}>Spent this month</Text>
        <Text style={typography.display}>{formatINR(total)}</Text>
        <Text style={typography.caption}>{formatINR(getMonthDue(rem))} still due</Text>
      </LinearGradient>

      <Card>
        {CATEGORIES.map((c) => {
          const s = month.filter((e) => e.category === c).reduce((sum, e) => sum + e.amount, 0);
          return (
            <View key={c}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={typography.body}>{c}</Text>
                <Text style={typography.bodyStrong}>{formatINR(s)}</Text>
              </View>
              <ProgressBar pct={total ? Math.round((s / total) * 100) : 0} />
            </View>
          );
        })}
      </Card>

      <SectionHeader title="Payments" />
      {sorted.length ? (
        <ListCard>
          {sorted.map((e) => (
            <ListRow
              key={e.id}
              icon="wallet"
              title={e.title}
              subtitle={`${formatDate(e.date)} · ${e.category}`}
              right={
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={typography.bodyStrong}>{formatINR(e.amount)}</Text>
                  <IconButton
                    name="trash"
                    label={`Delete ${e.title}`}
                    color={colors.muted}
                    onPress={() =>
                      open({
                        kind: 'confirm',
                        title: 'Delete this payment?',
                        confirmLabel: 'Delete',
                        onConfirm: () => { deleteExpense(e.id); useUI.getState().showToast('Payment removed'); },
                      })
                    }
                  />
                </View>
              }
            />
          ))}
        </ListCard>
      ) : (
        <Card><Empty title="No payments yet" message="Record one with the + button." /></Card>
      )}
    </Screen>
  );
}
