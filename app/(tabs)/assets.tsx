import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, Chip, ChipRow, Empty, Header, IconButton, ListCard, ListRow, Screen } from '@/components/ui';
import { colors, layout, radius, toneStyles, typography } from '@/constants/theme';
import { getOpenReminders, useOrbitStore } from '@/store/useOrbitStore';
import { ASSET_SCHEMA } from '@/types';
import { daysUntil, relativeLabel, toneForDays } from '@/utils/dates';
import { assetSubtitle } from '@/utils/derived';

const FILTERS = ['All', 'Home', 'Vehicle', 'Finance'] as const;

export default function Assets() {
  const router = useRouter();
  const { cat, t } = useLocalSearchParams<{ cat?: string; t?: string }>();
  const assets = useOrbitStore((s) => s.assets);
  const rem = useOrbitStore((s) => s.rem);
  const [filter, setFilter] = useState<string>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (cat && (FILTERS as readonly string[]).includes(cat)) setFilter(cat);
  }, [cat, t]);

  const nextByAsset = useMemo(() => {
    const m = new Map<string, string>();
    getOpenReminders(rem).forEach((r) => { if (r.assetId && !m.has(r.assetId)) m.set(r.assetId, r.date); });
    return m;
  }, [rem]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter(
      (a) => (filter === 'All' || ASSET_SCHEMA[a.type].group === filter) && (!q || JSON.stringify(a.fields).toLowerCase().includes(q)),
    );
  }, [assets, filter, query]);

  return (
    <Screen tab>
      <Header title="Assets" right={<IconButton name="plus" label="Add asset" bordered onPress={() => router.push('/categories')} />} />
      <View style={styles.search}>
        <TextInput
          accessibilityLabel="Search assets"
          value={query}
          onChangeText={setQuery}
          placeholder="Search assets"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          style={styles.input}
        />
      </View>
      <ChipRow>
        {FILTERS.map((f) => <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}
      </ChipRow>
      {list.length ? (
        <ListCard>
          {list.map((a) => {
            const date = nextByAsset.get(a.id);
            return (
              <ListRow
                key={a.id}
                icon={ASSET_SCHEMA[a.type].icon}
                title={a.fields.name}
                subtitle={assetSubtitle(a)}
                onPress={() => router.push(`/asset/${a.id}`)}
                right={date ? <Text style={[typography.captionStrong, { color: toneStyles[toneForDays(daysUntil(date))].fg }]}>{relativeLabel(date)}</Text> : undefined}
              />
            );
          })}
        </ListCard>
      ) : (
        <Card><Empty title={assets.length ? 'No matches' : 'No assets yet'} message={assets.length ? 'Try another search or filter.' : 'Tap + to add your first asset.'} /></Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { marginBottom: 0 },
  input: { minHeight: layout.inputHeight, borderRadius: radius.control, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 14, fontSize: 16, color: colors.text },
});
