import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';

import { colors, radius, type } from './tokens';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  color?: string;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

function luminance(hex: string): number {
  const normalized = hex.replace('#', '');
  if (!/^[\da-f]{6}$/i.test(normalized)) return 1;
  const channels = [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground: string, background: string): number {
  const light = Math.max(luminance(foreground), luminance(background));
  const dark = Math.min(luminance(foreground), luminance(background));
  return (light + 0.05) / (dark + 0.05);
}

function darken(hex: string, amount: number): string {
  const normalized = hex.replace('#', '');
  if (!/^[\da-f]{6}$/i.test(normalized)) return colors.ink;
  const channels = [0, 2, 4].map((offset) =>
    Math.round(parseInt(normalized.slice(offset, offset + 2), 16) * (1 - amount)),
  );
  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function accessibleOutline(color: string): string {
  let outline = color;
  let amount = 0;
  while (contrastRatio(outline, colors.surface) < 3 && amount < 0.7) {
    amount += 0.08;
    outline = darken(color, amount);
  }
  return outline;
}

function foregroundFor(color: string): string {
  return contrastRatio(colors.ink, color) >= contrastRatio(colors.surface, color) ? colors.ink : colors.surface;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  color = colors.leaf,
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  const primaryText = foregroundFor(color);
  const bgStyle =
    variant === 'primary'
      ? { backgroundColor: color }
      : variant === 'secondary'
        ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: accessibleOutline(color) }
        : { backgroundColor: 'transparent' };

  const textColor =
    variant === 'primary' ? primaryText : variant === 'secondary' ? accessibleOutline(color) : colors.leafInk;

  const handlePress = () => {
    if (disabled || loading) return;
    if (variant === 'primary') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        bgStyle,
        disabled && styles.disabled,
        pressed && !disabled && !loading && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  text: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 15,
    lineHeight: 21,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
