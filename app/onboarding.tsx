import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconKey } from '@/components/Icon';
import { Button } from '@/components/ui';
import { colors, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';

const PAGES: { title: string; body: string; icon: IconKey }[] = [
  { title: 'Keep every asset in orbit', body: 'Appliances, vehicles, cards and deposits, together in one calm place.', icon: 'grid' },
  { title: 'Never miss a due date', body: 'Services, insurance, PUC and bills arrive as gentle reminders.', icon: 'bell' },
  { title: 'Private by design', body: 'ORBIT stores only nicknames and the last four digits. Never full card numbers, CVVs or PINs.', icon: 'check' },
];

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setSeen = useOrbitStore((s) => s.setSeen);
  const [i, setI] = useState(0);
  const page = PAGES[i];
  const last = i === PAGES.length - 1;
  const finish = () => { setSeen(); router.replace('/(tabs)/home'); };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: insets.bottom + 20, paddingHorizontal: 24 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <View style={{ width: 96, height: 96, borderRadius: 30, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={page.icon} size={44} color={colors.primary} />
        </View>
        <Text style={[typography.title, { textAlign: 'center' }]}>{page.title}</Text>
        <Text style={[typography.body, { textAlign: 'center', color: colors.muted, maxWidth: 300 }]}>{page.body}</Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }} accessibilityLabel={`Page ${i + 1} of ${PAGES.length}`}>
          {PAGES.map((_, j) => (
            <View key={j} style={{ width: j === i ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: j === i ? colors.primary : '#D5DBEA' }} />
          ))}
        </View>
      </View>
      <Button label={last ? 'Get started' : 'Continue'} full onPress={() => (last ? finish() : setI(i + 1))} />
      {!last ? <Button label="Skip" variant="soft" full style={{ marginTop: 10 }} onPress={finish} /> : null}
    </View>
  );
}
