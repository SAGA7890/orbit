import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Card, Empty, Header, ListCard, ListRow, Screen } from '@/components/ui';
import { toneStyles, typography } from '@/constants/theme';
import { Text } from 'react-native';
import { useOrbitStore } from '@/store/useOrbitStore';
import { buildNotifItems } from '@/utils/derived';

export default function Notifications() {
  const router = useRouter();
  const rem = useOrbitStore((s) => s.rem);
  const assets = useOrbitStore((s) => s.assets);
  const expenses = useOrbitStore((s) => s.expenses);
  const lead = useOrbitStore((s) => s.lead);
  const nt = useOrbitStore((s) => s.nt);
  const items = useMemo(() => buildNotifItems({ rem, assets, expenses, lead, nt }), [rem, assets, expenses, lead, nt]);

  return (
    <Screen>
      <Header title="Notifications" back />
      {items.length ? (
        <ListCard>
          {items.map((n) => (
            <ListRow
              key={n.id}
              icon="bell"
              title={n.title}
              subtitle={<Text style={[typography.captionStrong, { color: toneStyles[n.tone].fg }]}>{n.label}</Text>}
              onPress={n.assetId ? () => router.push(`/asset/${n.assetId}`) : undefined}
            />
          ))}
        </ListCard>
      ) : (
        <Card><Empty title="All quiet" message="Nothing needs your attention." /></Card>
      )}
    </Screen>
  );
}
