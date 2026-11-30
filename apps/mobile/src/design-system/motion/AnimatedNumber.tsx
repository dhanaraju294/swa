import React, { useEffect, useMemo } from 'react';
import { StyleProp, Text, TextStyle, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useReducedMotion } from './useReducedMotion';

type Props = {
  /** The figure to show. Null renders the empty mark. */
  value: number | null;
  /** Marker for "no data yet". */
  empty?: string;
  fontFamily?: string;
  fontSize?: number;
  lineHeight?: number;
  color?: string;
  /** Static text after the figure, like "days". */
  suffix?: string;
  suffixStyle?: StyleProp<TextStyle>;
  style?: StyleProp<TextStyle>;
  /**
   * Spoken as one figure for screen readers. When set, the odometer columns
   * are hidden from the accessibility tree so digits are not read one by one.
   */
  accessibilityLabel?: string;
};

const SPRING = { stiffness: 300, damping: 32 };

/**
 * Kinetic data choreography: figures roll to their new value instead of
 * popping. Digits use a spring odometer; non-digit characters sit still.
 * Reduce Motion switches the roll off and values settle instantly.
 */
export function AnimatedNumber({
  value,
  empty = '—',
  fontFamily = 'Fraunces_600SemiBold',
  fontSize = 20,
  lineHeight,
  color,
  suffix,
  suffixStyle,
  style,
  accessibilityLabel,
}: Props) {
  const height = lineHeight ?? Math.round(fontSize * 1.18);
  const digitStyle: StyleProp<TextStyle> = useMemo(
    () => [
      {
        fontFamily,
        fontSize,
        lineHeight: height,
        height,
        color,
        fontVariant: ['tabular-nums'] as ('tabular-nums' | 'lining-nums')[],
        textAlign: 'center' as const,
      },
      style,
    ],
    [fontFamily, fontSize, height, color, style],
  );

  const a11y = accessibilityLabel
    ? { accessible: true, accessibilityLabel, importantForAccessibility: 'no-hide-descendants' as const }
    : { accessible: false as const };

  if (value == null) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} {...a11y}>
        <Text style={digitStyle}>{empty}</Text>
        {suffix ? <Text style={suffixStyle}>{suffix}</Text> : null}
      </View>
    );
  }

  const chars = String(Math.round(value)).split('');

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} {...a11y}>
      {chars.map((char, index) =>
        /\d/.test(char) ? (
          <DigitColumn
            key={`${index}-${char === '0' ? 'zero' : ''}`}
            digit={Number(char)}
            height={height}
            style={digitStyle}
          />
        ) : (
          <Text key={`${index}-${char}`} style={digitStyle}>
            {char}
          </Text>
        ),
      )}
      {suffix ? <Text style={suffixStyle}>{suffix}</Text> : null}
    </View>
  );
}

function DigitColumn({ digit, height, style }: { digit: number; height: number; style: StyleProp<TextStyle> }) {
  const reduced = useReducedMotion();
  const position = useSharedValue(digit);

  useEffect(() => {
    position.value = reduced ? digit : withSpring(digit, SPRING);
  }, [digit, reduced, position]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -position.value * height }],
  }));

  return (
    <View style={{ height, overflow: 'hidden' }} accessible={false}>
      <Animated.View style={animatedStyle}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <Text key={n} style={style}>
            {n}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}
