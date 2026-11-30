import React, { useEffect } from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { useReducedMotion } from './useReducedMotion';

type Props = {
  children: React.ReactNode;
  /** Position in a cascade; each step adds 40ms. 0 starts immediately. */
  index?: number;
  delay?: number;
  /** How far the content rises while fading in. */
  y?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * A quiet entrance: fade plus a short rise, staggered 40ms per index.
 * Runs once on mount and settles — never loops, never bounces. Respects
 * Reduce Motion by rendering settled content immediately.
 */
export function StaggerInView({ children, index = 0, delay, y = 12, style }: Props) {
  const reduced = useReducedMotion();
  const settled = useSharedValue(0);
  const totalDelay = delay ?? 60 + index * 40;

  useEffect(() => {
    settled.value = reduced
      ? 1
      : withDelay(totalDelay, withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) }));
  }, [reduced, settled, totalDelay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: settled.value,
    transform: [{ translateY: (1 - settled.value) * y }],
  }));

  return reduced ? (
    <View style={style}>{children}</View>
  ) : (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}

/**
 * A single spring pop for moments that earned it: a saved reflection, a
 * finished exercise. Scales 0.94 to 1 and fades in once.
 */
export function PopInView({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const settled = useSharedValue(0);

  useEffect(() => {
    settled.value = reduced ? 1 : withDelay(90, withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
  }, [reduced, settled]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: settled.value,
    transform: [{ scale: 0.94 + 0.06 * settled.value }],
  }));

  return reduced ? (
    <View style={style}>{children}</View>
  ) : (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
}
