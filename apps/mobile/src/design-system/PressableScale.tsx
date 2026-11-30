import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { useReducedMotion } from './motion/useReducedMotion';

type Props = PressableProps & {
  style?: StyleProp<ViewStyle>;
  /** A short tick on press. Off for dense lists. */
  haptic?: boolean;
  pressedScale?: number;
};

const PRESS_IN = { duration: 90 };
const SPRING_BACK = { stiffness: 420, damping: 30 };

/**
 * Every pressable surface feels alive: a spring-physics scale-down on press
 * with a soft tick, the way best-in-class buttons respond. Under Reduce
 * Motion the element only dims, it never moves. All accessibility props
 * pass through untouched.
 */
export function PressableScale({
  style,
  haptic = true,
  pressedScale = 0.97,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: Props) {
  const reduced = useReducedMotion();
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    const styleValue: Record<string, unknown> = { opacity: 1 - 0.12 * pressed.value };
    if (!reduced) styleValue.transform = [{ scale: 1 - (1 - pressedScale) * pressed.value }];
    return styleValue;
  });

  return (
    <Pressable
      {...props}
      onPressIn={(event) => {
        pressed.value = withTiming(1, PRESS_IN);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        pressed.value = reduced ? withTiming(0, PRESS_IN) : withSpring(0, SPRING_BACK);
        onPressOut?.(event);
      }}
      onPress={(event) => {
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPress?.(event);
      }}
    >
      <Animated.View style={[style as StyleProp<ViewStyle>, animatedStyle]}>
        {props.children as React.ReactNode}
      </Animated.View>
    </Pressable>
  );
}
