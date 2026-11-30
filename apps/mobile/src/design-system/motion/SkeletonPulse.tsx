import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { colors } from '../tokens';
import { useReducedMotion } from './useReducedMotion';

type Props = {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
};

/**
 * Quiet placeholder block that breathes while data loads — no spinners.
 * Reduce Motion renders a still block instead of a pulsing one.
 */
export function SkeletonPulse({ width = '100%', height = 16, radius = 8, style }: Props) {
  const reduced = useReducedMotion();
  const base: ViewStyle = { width, height, borderRadius: radius, backgroundColor: colors.paperSunken };

  if (reduced) return <View style={[base, style]} />;
  return <PulsingBlock base={base} style={style} />;
}

function PulsingBlock({ base, style }: { base: ViewStyle; style?: ViewStyle }) {
  const phase = useSharedValue(0);

  useEffect(() => {
    phase.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [phase]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - 0.45 * phase.value,
  }));

  return <Animated.View style={[base, style, animatedStyle]} />;
}
