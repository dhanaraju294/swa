import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

import { colors, radius } from './tokens';

type CardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  /** A quiet tinted surface for the few moments that earn it. */
  tint?: string;
  /** Hairline outline on top of the surface step. Off by default. */
  bordered?: boolean;
};

/**
 * Cards are quiet surfaces, not boxes: a surface step against the paper plus
 * an optional hairline. No glow, no heavy border, no colored shadow.
 */
export function Card({ children, style, tint, bordered }: CardProps) {
  return (
    <View style={[styles.card, tint && { backgroundColor: tint }, bordered && styles.bordered, style]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  bordered: {
    borderWidth: 1,
    borderColor: colors.hairline,
  },
});
