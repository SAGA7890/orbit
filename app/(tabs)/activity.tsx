import { useRouter } from 'expo-router';
import React from 'react';
import { Card, Empty, Header, ListCard, ListRow, Screen } from '@/components/ui';
import { IconKey } from '@/components/Icon';
import { useOrbitStore } from '@/store/useOrbitStore';
import { formatTimestamp } from '@/utils/dates';

const iconFor = (text: string): IconKey => (/^Paid/.test(text) ? 'wallet' : /^Deleted/.test(text) ? 'trash' : 'check');

export default function Activity() {
  const router = useRouter();
  const act = useOrbitStore((s) => s.act);
  const assets = useOrbitStore((s) => s.assets);
  const items = act.slice(0, 60);

  return (
    <Screen tab>
      <Header title="Activity" />
      {items.length ? (
        <ListCard>
          {items.map((x) => {
            const linked = x.assetId && assets.some((a) => a.id === x.assetId) ? x.assetId : undefined;
            return (
              <ListRow
                key={x.id}
                icon={iconFor(x.text)}
                title={x.text}
                subtitle={formatTimestamp(x.at)}
                onPress={linked ? () => router.push(`/asset/${linked}`) : undefined}
              />
            );
          })}
        </ListCard>
      ) : (
        <Card><Empty title="No activity yet" message="Your actions will appear here." /></Card>
      )}
    </Screen>
  );
}
