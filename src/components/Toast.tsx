import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { useUI } from '@/store/useUI';

export function Toast() {
  const toast = useUI((s) => s.toast);
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + 8 }]}>
      <View accessibilityLiveRegion="polite" style={[styles.toast, toast.error && { backgroundColor: colors.alert }]}>
        <Text style={styles.text}>{toast.message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 20, right: 20, zIndex: 100 },
  toast: { backgroundColor: colors.text, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16 },
  text: { color: '#FFFFFF', fontSize: 15, fontWeight: '500' },
});
