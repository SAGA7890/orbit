import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { ChipSelect, DateField, TextField } from '@/components/FormFields';
import { Button, Card, Empty, Header, Screen } from '@/components/ui';
import { colors, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { ASSET_SCHEMA, Asset, AssetType } from '@/types';
import * as haptics from '@/utils/haptics';
import { Errors, toValues, validateAsset, Values } from '@/utils/validation';

/** Add (params: type) or edit (params: type and id) an asset. */
export default function AssetEdit() {
  const { type, id } = useLocalSearchParams<{ type?: string; id?: string }>();
  const asset = useOrbitStore((s) => (id ? s.assets.find((a) => a.id === id) : undefined));
  const resolved = (asset?.type ?? type) as AssetType | undefined;

  if (!resolved || !ASSET_SCHEMA[resolved]) {
    return (
      <Screen>
        <Header title="Asset" back />
        <Card><Empty title="Nothing to edit" message="Open this screen from Add asset or an asset's Edit button." /></Card>
      </Screen>
    );
  }
  return <AssetForm type={resolved} asset={asset} />;
}

function AssetForm({ type, asset }: { type: AssetType; asset?: Asset }) {
  const router = useRouter();
  const addAsset = useOrbitStore((s) => s.addAsset);
  const updateAsset = useOrbitStore((s) => s.updateAsset);
  const [values, setValues] = useState<Values>(() => toValues(type, asset?.fields));
  const [errors, setErrors] = useState<Errors>({});
  const schema = ASSET_SCHEMA[type];
  const editing = Boolean(asset);

  const set = (key: string) => (v: string) => setValues((p) => ({ ...p, [key]: v }));

  const save = () => {
    const res = validateAsset(type, values);
    setErrors(res.errors);
    if (!res.fields) {
      haptics.warning();
      useUI.getState().showToast('Please fix the highlighted fields', true);
      return;
    }
    haptics.success();
    if (asset) {
      updateAsset(asset.id, res.fields);
      useUI.getState().showToast(`Saved ${res.fields.name}`);
      router.back();
    } else {
      const newId = addAsset(type, res.fields);
      useUI.getState().showToast(`Added ${res.fields.name}`);
      router.replace(`/asset/${newId}`);
    }
  };

  return (
    <Screen>
      <Header title={`${editing ? 'Edit' : 'Add'} ${schema.label.toLowerCase()}`} back />
      {schema.fields.map((d) => {
        const common = { label: d.label, required: d.required, error: errors[d.key], value: values[d.key] ?? '' };
        if (d.kind === 'date') return <DateField key={d.key} {...common} onChange={set(d.key)} />;
        if (d.kind === 'select') return <ChipSelect key={d.key} label={d.label} options={d.options ?? []} value={common.value} onChange={set(d.key)} />;
        if (d.kind === 'last4') {
          return <TextField key={d.key} {...common} keyboardType="number-pad" maxLength={4} placeholder="1234" onChangeText={(v) => set(d.key)(v.replace(/\D/g, '').slice(0, 4))} />;
        }
        if (d.kind === 'number') {
          return <TextField key={d.key} {...common} keyboardType={d.key === 'int' ? 'number-pad' : 'decimal-pad'} onChangeText={set(d.key)} />;
        }
        return (
          <TextField
            key={d.key}
            {...common}
            autoCapitalize={d.key === 'reg' ? 'characters' : d.key === 'name' || d.key === 'iss' ? 'words' : 'sentences'}
            onChangeText={set(d.key)}
          />
        );
      })}
      {type === 'card' ? (
        <Text style={[typography.caption, { color: colors.muted, marginBottom: 14 }]}>
          ORBIT never asks for full card numbers, CVVs, PINs or banking passwords.
        </Text>
      ) : null}
      <Button label={editing ? 'Save changes' : 'Add to ORBIT'} full onPress={save} />
    </Screen>
  );
}
