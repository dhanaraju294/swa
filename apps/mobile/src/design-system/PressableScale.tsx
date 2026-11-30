import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, PressableProps, StyleSheet, StyleProp, ViewStyle } from 'react-native';

type Props = PressableProps & {
  style?: StyleProp<ViewStyle>;
  /** A short tick on press. Off for dense lists. */
  haptic?: boolean;
  pressedScale?: number;
};

/**
 * Every pressable surface should feel alive: a small scale-down spring on
 * press with an optional soft tick. All accessibility props pass through.
 */
export function PressableScale({ style, haptic = true, pressedScale = 0.98, onPress, ...props }: Props) {
  const handlePress = (event: Parameters<NonNullable<PressableProps['onPress']>>[0]) => {
    if (haptic) Haptics.selectionAsync().catch(() => {});
    onPress?.(event);
  };

  return (
    <Pressable
      {...props}
      onPress={handlePress}
      style={({ pressed }) => [pressed && { transform: [{ scale: pressedScale }] }, style]}
    />
  );
}
