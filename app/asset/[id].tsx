import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { ReminderRow } from '@/components/ReminderRow';
import { Button, Card, Empty, Header, IconButton, IconTile, ListCard, SectionHeader, Screen } from '@/components/ui';
import { colors, radius, toneStyles, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { ASSET_SCHEMA, Asset, AssetFields, FIELD_LABELS, FieldDef } from '@/types';
import { daysUntil, formatDate, formatINR, formatNumber, formatTimestamp, relativeLabel, toneForDays } from '@/utils/dates';
import { assetSubtitle } from '@/utils/derived';
import * as haptics from '@/utils/haptics';

function FactValue({ def, fields }: { def: FieldDef; fields: AssetFields }) {
  const raw = fields[def.key];
  if (def.kind === 'date' && typeof raw === 'string') {
    const days = daysUntil(raw);
    return (
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={typography.body}>{formatDate(raw)}</Text>
        <Text style={[typography.captionStrong, { color: toneStyles[toneForDays(days)].fg }]}>{relativeLabel(raw)}</Text>
      </View>
    );
  }
  let text = String(raw);
  if (def.key === 'amt' || def.key === 'fee') text = formatINR(Number(raw));
  else if (def.key === 'odo') text = `${formatNumber(Number(raw))} km`;
  else if (def.key === 'int') text = `${raw} months`;
  else if (def.key === 'l4') text = `••${raw}`;
  else if (def.key === 'kind') text = raw === 'FD' ? 'Fixed deposit' : 'EMI';
  return <Text style={[typography.body, { textAlign: 'right', flexShrink: 1 }]}>{text}</Text>;
}

export default function AssetDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const asset = useOrbitStore((s) => s.assets.find((a) => a.id === id));
  const rem = useOrbitStore((s) => s.rem);
  const act = useOrbitStore((s) => s.act);
  const deleteAsset = useOrbitStore((s) => s.deleteAsset);
  const { open, showToast } = useUI.getState();

  const openRem = useMemo(
    () => rem.filter((r) => r.assetId === id && !r.done).sort((a, b) => (a.date < b.date ? -1 : 1)),
    [rem, id],
  );
  const history = useMemo(() => act.filter((x) => x.assetId === id).slice(0, 4), [act, id]);

  if (!asset) {
    return (
      <Screen>
        <Header title="Asset" back />
        <Card><Empty title="Asset not found" message="It may have been deleted." /></Card>
      </Screen>
    );
  }

  const schema = ASSET_SCHEMA[asset.type];
  const facts = schema.fields.filter((d) => d.key !== 'name' && asset.fields[d.key] !== undefined && asset.fields[d.key] !== '');

  const confirmDelete = (a: Asset) =>
    open({
      kind: 'confirm',
      title: `Delete ${a.fields.name}?`,
      message: 'Its reminders will be removed too. Logged expenses are kept.',
      confirmLabel: 'Delete',
      onConfirm: () => {
        deleteAsset(a.id);
        haptics.warning();
        router.replace('/(tabs)/assets');
        showToast('Asset deleted');
      },
    });

  return (
    <Screen>
      <Header
        title={asset.fields.name}
        back
        right={<IconButton name="edit" label="Edit asset" bordered onPress={() => router.push({ pathname: '/asset/edit', params: { type: asset.type, id: asset.id } })} />}
      />
      <LinearGradient colors={[colors.lavender, '#FFFFFF']} start={{ x: 0.1, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 12 }}>
        <IconTile name={schema.icon} size={52} />
        <Text style={[typography.section, { marginTop: 12 }]}>{schema.label}</Text>
        <Text style={typography.caption}>{assetSubtitle(asset)}</Text>
      </LinearGradient>

      <ListCard>
        {facts.map((d) => (
          <View key={d.key} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
            <Text style={typography.caption}>{FIELD_LABELS[d.key] ?? d.label}</Text>
            <FactValue def={d} fields={asset.fields} />
          </View>
        ))}
      </ListCard>

      <SectionHeader title="Reminders" actionLabel="Add" onAction={() => open({ kind: 'reminderForm', assetId: asset.id })} />
      {openRem.length ? (
        <ListCard>{openRem.map((r) => <ReminderRow key={r.id} r={r} />)}</ListCard>
      ) : (
        <Card><Empty title="No open reminders" /></Card>
      )}

      <SectionHeader title="History" />
      {history.length ? (
        <ListCard>
          {history.map((x) => (
            <View key={x.id} style={{ paddingVertical: 12 }}>
              <Text style={typography.body}>{x.text}</Text>
              <Text style={typography.caption}>{formatTimestamp(x.at)}</Text>
            </View>
          ))}
        </ListCard>
      ) : (
        <Card><Empty title="No activity yet" /></Card>
      )}

      <View style={{ gap: 10, marginTop: 8 }}>
        <Button label="Record expense" icon="wallet" variant="soft" full onPress={() => open({ kind: 'expense', assetId: asset.id })} />
        <Button label="Delete asset" icon="trash" variant="danger" full onPress={() => confirmDelete(asset)} />
      </View>
    </Screen>
  );
}
