import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Text } from 'react-native';
import { Card, Empty, Header, ListCard, ListRow, Pill, Screen } from '@/components/ui';
import { colors, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { formatDate } from '@/utils/dates';
import { buildDocItems, docStatus } from '@/utils/derived';

export default function Documents() {
  const router = useRouter();
  const assets = useOrbitStore((s) => s.assets);
  const items = useMemo(() => buildDocItems(assets), [assets]);

  return (
    <Screen>
      <Header title="Documents & warranties" back />
      <Text style={[typography.body, { color: colors.muted, marginTop: -6, marginBottom: 12 }]}>
        Expiry dates for warranties, AMCs, insurance and PUC.
      </Text>
      {items.length ? (
        <ListCard>
          {items.map((d) => {
            const st = docStatus(d.date);
            return (
              <ListRow
                key={d.id}
                icon="file"
                title={d.label}
                subtitle={`${d.assetName} · ${formatDate(d.date)}`}
                right={<Pill label={st.label} tone={st.tone} />}
                onPress={() => router.push(`/asset/${d.assetId}`)}
                chevron={false}
              />
            );
          })}
        </ListCard>
      ) : (
        <Card><Empty title="No documents yet" message="Add warranty or insurance dates to an asset." /></Card>
      )}
    </Screen>
  );
}
