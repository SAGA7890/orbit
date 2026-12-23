import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Card, Chip, Header, Screen } from '@/components/ui';
import { colors, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { LEAD_OPTIONS, NotifToggles } from '@/types';
import * as haptics from '@/utils/haptics';

const TOGGLES: { key: keyof NotifToggles; label: string }[] = [
  { key: 'due', label: 'Due-date reminders' },
  { key: 'war', label: 'Warranty and expiry alerts' },
  { key: 'pay', label: 'Payment confirmations' },
];

export default function Settings() {
  const name = useOrbitStore((s) => s.name);
  const lead = useOrbitStore((s) => s.lead);
  const nt = useOrbitStore((s) => s.nt);
  const setLead = useOrbitStore((s) => s.setLead);
  const toggleNotif = useOrbitStore((s) => s.toggleNotif);
  const resetToSample = useOrbitStore((s) => s.resetToSample);
  const open = useUI((s) => s.open);

  return (
    <Screen>
      <Header title="Settings" back />
      <Card>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={typography.bodyStrong}>Your name</Text>
            <Text style={typography.caption}>{name}</Text>
          </View>
          <Button label="Edit" variant="soft" onPress={() => open({ kind: 'name' })} />
        </View>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={typography.bodyStrong}>Remind me</Text>
            <Text style={typography.caption}>days before a due date</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {LEAD_OPTIONS.map((n) => (
              <Chip key={n} label={String(n)} active={lead === n} onPress={() => { haptics.tap(); setLead(n); }} />
            ))}
          </View>
        </View>
        {TOGGLES.map((t) => (
          <View key={t.key} style={styles.row}>
            <Text style={[typography.body, { flex: 1 }]}>{t.label}</Text>
            <Switch
              accessibilityLabel={t.label}
              value={nt[t.key]}
              onValueChange={() => { haptics.tap(); toggleNotif(t.key); }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
      </Card>

      <Card>
        <Text style={typography.bodyStrong}>Privacy</Text>
        <Text style={[typography.caption, { marginTop: 4 }]}>
          ORBIT keeps everything on this device. It never asks for full card numbers, CVVs, PINs or banking passwords.
        </Text>
      </Card>

      <Button
        label="Reset to sample data"
        variant="danger"
        full
        onPress={() =>
          open({
            kind: 'confirm',
            title: 'Reset all data to the sample set?',
            message: 'Your assets, reminders, expenses and activity will be replaced.',
            confirmLabel: 'Reset',
            onConfirm: () => { resetToSample(); useUI.getState().showToast('Sample data restored'); },
          })
        }
      />
      <Text style={[typography.caption, { textAlign: 'center', marginTop: 14 }]}>ORBIT 1.0.0</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 6 },
});
