import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { colors } from './tokens';

type Props = {
  size?: number;
};

/**
 * The Swa signature: two petals leaning into each other, flat ink colors.
 * No gradient, no gloss — a quiet glyph from the product's world.
 */
export function PetalMark({ size = 34 }: Props) {
  return (
    <View style={[styles.mark, { width: size, height: size }]}>
      <Svg viewBox="0 0 34 34" width={size} height={size} accessible={false}>
        <Rect x="3" y="2" width="10" height="30" rx="5" fill={colors.leaf} transform="rotate(-8 8 17)" />
        <Rect
          x="21"
          y="2"
          width="10"
          height="30"
          rx="5"
          fill={colors.gold}
          opacity={0.85}
          transform="rotate(8 26 17)"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {},
});
