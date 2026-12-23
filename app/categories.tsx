import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { Card, Header, IconTile, Screen } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { colors, typography } from '@/constants/theme';
import { ASSET_SCHEMA, AssetType } from '@/types';

const OPTIONS: { type: AssetType; description: string }[] = [
  { type: 'app', description: 'Service, warranty, AMC and filters' },
  { type: 'veh', description: 'Service, odometer, insurance and PUC' },
  { type: 'card', description: 'Bill dates and annual fee. Nickname and last 4 digits only' },
  { type: 'fin', description: 'Loan EMIs and fixed deposit maturity' },
];

export default function Categories() {
  const router = useRouter();
  return (
    <Screen>
      <Header title="Add to ORBIT" back />
      <Text style={[typography.body, { color: colors.muted, marginTop: -6, marginBottom: 16 }]}>What would you like to keep track of?</Text>
      {OPTIONS.map(({ type, description }) => (
        <Card key={type} accessibilityLabel={`Add ${ASSET_SCHEMA[type].label}`} onPress={() => router.push({ pathname: '/asset/edit', params: { type } })}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <IconTile name={ASSET_SCHEMA[type].icon} />
            <View style={{ flex: 1 }}>
              <Text style={typography.bodyStrong}>{ASSET_SCHEMA[type].label}</Text>
              <Text style={typography.caption}>{description}</Text>
            </View>
            <Icon name="chevron" size={18} color={colors.muted} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}
