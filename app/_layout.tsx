import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SheetHost } from '@/components/SheetHost';
import { Toast } from '@/components/Toast';
import { colors } from '@/constants/theme';
import { useNotificationSync } from '@/hooks/useNotificationSync';

function NotificationBridge() {
  useNotificationSync();
  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        </Stack>
        <NotificationBridge />
        <SheetHost />
        <Toast />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
