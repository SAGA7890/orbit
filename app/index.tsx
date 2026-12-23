import { Redirect } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '@/constants/theme';
import { useOrbitStore } from '@/store/useOrbitStore';

export default function Splash() {
  const hydrated = useOrbitStore((s) => s.hydrated);
  const seen = useOrbitStore((s) => s.seen);
  const [minTime, setMinTime] = useState(false);
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setTimeout(() => setMinTime(true), 1400);
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => { clearTimeout(t); loop.stop(); };
  }, [spin]);

  if (hydrated && minTime) return <Redirect href={seen ? '/(tabs)/home' : '/onboarding'} />;

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Svg width={120} height={120} viewBox="0 0 120 120">
          <Circle cx={60} cy={60} r={50} fill="none" stroke={colors.orbit} strokeWidth={1.5} />
          <Circle cx={60} cy={60} r={32} fill="none" stroke={colors.primary} strokeWidth={2} strokeDasharray="6 6" />
          <Circle cx={60} cy={60} r={14} fill={colors.primary} />
          <Circle cx={104} cy={36} r={6} fill="#6FCDA6" />
        </Svg>
      </Animated.View>
      <Text style={[typography.title, { letterSpacing: 4 }]}>ORBIT</Text>
      <Text style={typography.caption}>Everything that needs you, in one place.</Text>
    </View>
  );
}
