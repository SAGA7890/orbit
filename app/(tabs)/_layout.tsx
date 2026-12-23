import { Tabs, useSegments } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconKey } from '@/components/Icon';
import { colors, fabShadow, layout, radius, typography } from '@/constants/theme';
import { useUI } from '@/store/useUI';
import * as haptics from '@/utils/haptics';

const TABS: { name: string; title: string; icon: IconKey }[] = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'assets', title: 'Assets', icon: 'grid' },
  { name: 'reminders', title: 'Reminders', icon: 'bell' },
  { name: 'activity', title: 'Activity', icon: 'history' },
  { name: 'profile', title: 'Profile', icon: 'user' },
];

const FAB_TABS = ['home', 'assets', 'reminders'];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const segments = useSegments() as string[];
  const showFab = FAB_TABS.includes(segments[1] ?? 'home');
  const barHeight = layout.tabBarHeight + insets.bottom;

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelStyle: typography.tab,
          tabBarStyle: {
            height: barHeight,
            paddingTop: 6,
            paddingBottom: insets.bottom + 6,
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: StyleSheet.hairlineWidth * 2,
            elevation: 0,
          },
          sceneStyle: { backgroundColor: colors.bg },
        }}
        screenListeners={{ tabPress: () => haptics.tap() }}
      >
        {TABS.map((t) => (
          <Tabs.Screen
            key={t.name}
            name={t.name}
            options={{
              title: t.title,
              tabBarIcon: ({ color }) => <Icon name={t.icon} size={24} color={typeof color === 'string' ? color : undefined} />,
            }}
          />
        ))}
      </Tabs>
      {showFab ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quick Add"
          onPress={() => {
            haptics.tap();
            useUI.getState().open({ kind: 'quickAdd' });
          }}
          style={({ pressed }) => [styles.fab, fabShadow, { bottom: barHeight + 16 }, pressed && { opacity: 0.9 }]}
        >
          <Icon name="plus" size={20} color="#FFFFFF" strokeWidth={2.2} />
          <Text style={styles.fabText}>Quick Add</Text>
        </Pressable>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    height: layout.fabHeight,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    paddingLeft: 16,
    paddingRight: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fabText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
