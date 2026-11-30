import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';

import { colors, type } from './tokens';

type Props = {
  label: string;
  color?: string;
  style?: TextStyle;
};

/**
 * A quiet section label. Sentence case, secondary color — grouping comes from
 * proximity and weight of the content below it, not from shouty tracking.
 */
export function EyebrowLabel({ label, color, style }: Props) {
  return <Text style={[styles.label, color && { color }, style]}>{label}</Text>;
}

const styles = StyleSheet.create({
  label: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
    marginBottom: 8,
  },
});
