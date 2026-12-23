import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, radius, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { Sheet, useUI } from '@/store/useUI';
import { CATEGORIES, Category, SNOOZE_OPTIONS } from '@/types';
import { markDone } from '@/utils/actions';
import { formatDate, todayISO } from '@/utils/dates';
import * as haptics from '@/utils/haptics';
import { validateExpense, validateReminder, Errors, Values } from '@/utils/validation';
import { ChipSelect, DateField, TextField } from './FormFields';
import { Button, ListRow } from './ui';

const SNOOZE_LABELS: Record<number, string> = { 1: 'Tomorrow', 3: 'In 3 days', 7: 'Next week' };

export function SheetHost() {
  const sheet = useUI((s) => s.sheet);
  const close = useUI((s) => s.close);
  const { height } = useWindowDimensions();
  return (
    <Modal visible={sheet !== null} transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={close} />
        {sheet ? (
          <View style={[styles.sheet, { maxHeight: height * 0.88 }]}>
            <View style={styles.grabber} />
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
              <SheetBody sheet={sheet} />
            </ScrollView>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

function SheetBody({ sheet }: { sheet: Sheet }) {
  switch (sheet.kind) {
    case 'quickAdd': return <QuickAdd />;
    case 'snooze': return <SnoozeSheet id={sheet.id} />;
    case 'reminderActions': return <ReminderActions id={sheet.id} />;
    case 'reminderForm': return <ReminderForm id={sheet.id} assetId={sheet.assetId} />;
    case 'expense': return <ExpenseForm assetId={sheet.assetId} />;
    case 'name': return <NameForm />;
    case 'confirm': return <Confirm sheet={sheet} />;
  }
}

const Title = ({ text }: { text: string }) => <Text style={[typography.section, { marginBottom: 12 }]}>{text}</Text>;

function QuickAdd() {
  const router = useRouter();
  const { open, close } = useUI.getState();
  return (
    <View>
      <Title text="Quick Add" />
      <ListRow icon="plus" title="Add asset" subtitle="Appliance, vehicle, card or EMI" onPress={() => { close(); router.push('/categories'); }} />
      <ListRow icon="bell" title="Add reminder" subtitle="A one-off due date" onPress={() => open({ kind: 'reminderForm' })} />
      <ListRow icon="wallet" title="Record expense" subtitle="Log a payment you made" onPress={() => open({ kind: 'expense' })} />
    </View>
  );
}

function SnoozeSheet({ id }: { id: string }) {
  const snooze = useOrbitStore((s) => s.snoozeReminder);
  const { close, showToast } = useUI.getState();
  return (
    <View style={{ gap: 10 }}>
      <Title text="Snooze until" />
      {SNOOZE_OPTIONS.map((n) => (
        <Button
          key={n}
          label={SNOOZE_LABELS[n]}
          variant="soft"
          full
          onPress={() => {
            const date = snooze(id, n);
            close();
            if (date) showToast(`Snoozed to ${formatDate(date)}`);
          }}
        />
      ))}
    </View>
  );
}

function ReminderActions({ id }: { id: string }) {
  const r = useOrbitStore((s) => s.rem.find((x) => x.id === id));
  const del = useOrbitStore((s) => s.deleteReminder);
  const { open, close, showToast } = useUI.getState();
  if (!r) return null;
  return (
    <View style={{ gap: 10 }}>
      <Title text={r.title} />
      {!r.done ? (
        <>
          <Button label={r.amount > 0 ? 'Mark paid' : 'Mark done'} icon="check" full onPress={() => { close(); markDone(id); }} />
          <Button label="Snooze" icon="snooze" variant="soft" full onPress={() => open({ kind: 'snooze', id })} />
        </>
      ) : null}
      <Button label="Edit" icon="edit" variant="soft" full onPress={() => open({ kind: 'reminderForm', id })} />
      <Button
        label="Delete"
        icon="trash"
        variant="danger"
        full
        onPress={() =>
          open({
            kind: 'confirm',
            title: 'Delete this reminder?',
            confirmLabel: 'Delete',
            onConfirm: () => { del(id); showToast('Reminder deleted'); },
          })
        }
      />
    </View>
  );
}

function ReminderForm({ id, assetId }: { id?: string; assetId?: string }) {
  const existing = useOrbitStore((s) => s.rem.find((x) => x.id === id));
  const assets = useOrbitStore((s) => s.assets);
  const add = useOrbitStore((s) => s.addReminder);
  const update = useOrbitStore((s) => s.updateReminder);
  const [v, setV] = useState<Values>({
    title: existing?.title ?? '',
    date: existing?.date ?? todayISO(),
    amount: existing && existing.amount > 0 ? String(existing.amount) : '',
    assetId: existing?.assetId ?? assetId ?? '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const set = (k: string) => (x: string) => setV((p) => ({ ...p, [k]: x }));

  const save = () => {
    const res = validateReminder(v);
    setErrors(res.errors);
    if (!res.data) { useUI.getState().showToast('Please fix the highlighted fields', true); return; }
    if (id) update(id, res.data); else add(res.data);
    haptics.success();
    useUI.getState().close();
    useUI.getState().showToast('Reminder saved');
  };

  return (
    <View>
      <Title text={id ? 'Edit reminder' : 'Add reminder'} />
      <TextField label="Title" required value={v.title} onChangeText={set('title')} error={errors.title} />
      <DateField label="Date" required value={v.date} onChange={set('date')} error={errors.date} />
      <TextField label="Amount (₹, optional)" value={v.amount} onChangeText={set('amount')} keyboardType="decimal-pad" error={errors.amount} />
      <ChipSelect label="Linked asset" value={v.assetId} onChange={set('assetId')} options={[{ value: '', label: 'None' }, ...assets.map((a) => ({ value: a.id, label: a.fields.name }))]} />
      <Button label="Save reminder" full onPress={save} />
    </View>
  );
}

function ExpenseForm({ assetId }: { assetId?: string }) {
  const assets = useOrbitStore((s) => s.assets);
  const add = useOrbitStore((s) => s.addExpense);
  const [v, setV] = useState<Values>({ title: '', amount: '', date: todayISO(), category: 'Other', assetId: assetId ?? '' });
  const [errors, setErrors] = useState<Errors>({});
  const set = (k: string) => (x: string) => setV((p) => ({ ...p, [k]: x }));

  const save = () => {
    const res = validateExpense(v);
    setErrors(res.errors);
    if (!res.data) { useUI.getState().showToast('Please fix the highlighted fields', true); return; }
    add({ ...res.data, category: res.data.category as Category });
    haptics.success();
    useUI.getState().close();
    useUI.getState().showToast('Expense recorded');
  };

  return (
    <View>
      <Title text="Record expense" />
      <TextField label="What was it for?" required value={v.title} onChangeText={set('title')} error={errors.title} />
      <TextField label="Amount (₹)" required value={v.amount} onChangeText={set('amount')} keyboardType="decimal-pad" error={errors.amount} />
      <DateField label="Date" required value={v.date} onChange={set('date')} error={errors.date} />
      <ChipSelect label="Category" value={v.category} onChange={set('category')} options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
      <ChipSelect label="Related asset" value={v.assetId} onChange={set('assetId')} options={[{ value: '', label: 'None' }, ...assets.map((a) => ({ value: a.id, label: a.fields.name }))]} />
      <Button label="Save expense" full onPress={save} />
    </View>
  );
}

function NameForm() {
  const name = useOrbitStore((s) => s.name);
  const setName = useOrbitStore((s) => s.setName);
  const [v, setV] = useState(name);
  const [error, setError] = useState<string | undefined>();
  return (
    <View>
      <Title text="Your name" />
      <TextField label="Name" required value={v} onChangeText={setV} error={error} autoCapitalize="words" />
      <Button
        label="Save"
        full
        onPress={() => {
          if (!v.trim()) { setError('This field is required'); return; }
          setName(v);
          useUI.getState().close();
          useUI.getState().showToast('Name updated');
        }}
      />
    </View>
  );
}

function Confirm({ sheet }: { sheet: Extract<Sheet, { kind: 'confirm' }> }) {
  return (
    <View>
      <Title text={sheet.title} />
      {sheet.message ? <Text style={[typography.body, { marginBottom: 16, color: colors.muted }]}>{sheet.message}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Cancel" variant="soft" style={{ flex: 1 }} onPress={() => useUI.getState().close()} />
        <Button label={sheet.confirmLabel} variant="danger" style={{ flex: 1 }} onPress={() => { useUI.getState().close(); sheet.onConfirm(); }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: 20, paddingTop: 12 },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 14 },
});
