import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { useReducedMotion } from './useReducedMotion';

type Props = {
  /** 0 to 1. */
  progress: number;
  color: string;
  trackColor?: string;
  height?: number;
  style?: ViewStyle;
};

const SPRING = { stiffness: 170, damping: 26 };

/**
 * A progress meter that fills with spring physics, the way readiness meters
 * and battery fills move on best-in-class apps. Announce progress from the
 * parent with an accessibilityRole="progressbar" wrapper.
 */
export function SpringBar({ progress, color, trackColor, height = 4, style }: Props) {
  const reduced = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const fill = useSharedValue(0);

  useEffect(() => {
    const target = Math.max(0, Math.min(1, progress)) * trackWidth;
    if (reduced) {
      fill.value = target;
    } else {
      fill.value = withSpring(target, SPRING);
    }
  }, [progress, trackWidth, reduced, fill]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: fill.value,
  }));

  const onLayout = (event: LayoutChangeEvent) => setTrackWidth(event.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      style={[{ height, borderRadius: height / 2, overflow: 'hidden', backgroundColor: trackColor }, style]}
    >
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color }, animatedStyle]} />
    </View>
  );
}

/** Quiet placeholder block that breathes while data loads. */
export function SkeletonPulse({
  width = '100%',
  height = 16,
  radius: cornerRadius = 8,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  if (reduced || !visible) {
    return (
      <View
        style={[{ width, height, borderRadius: cornerRadius, backgroundColor: trackDefault }, style]}
        onLayout={() => setVisible(true)}
      />
    );
  }
  return <PulsingBlock width={width} height={height} radius={cornerRadius} style={style} />;
}

function PulsingBlock({
  width,
  height,
  radius: cornerRadius,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withTiming(0.55, { duration: 700 });
    const interval = setInterval(() => {
      opacity.value = withTiming(opacity.value > 0.7 ? 0.55 : 1, { duration: 700 });
    }, 700);
    return () => clearInterval(interval);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[{ width, height, borderRadius: cornerRadius, backgroundColor: trackDefault }, style, animatedStyle]}
    />
  );
}

const trackDefault = StyleSheet.flatten([]) as unknown as string;
