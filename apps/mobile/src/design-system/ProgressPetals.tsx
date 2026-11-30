import React from 'react';
import { View, StyleSheet } from 'react-native';

import { colors, spacing } from './tokens';

type Props = {
  total: number;
  current: number;
  completed?: number[];
};

/** One small petal per day: done, current, or to come. The signature detail. */
export function ProgressPetals({ total, current, completed = [] }: Props) {
  return (
    <View style={styles.row} accessibilityLabel={`Day ${current} of ${total}, ${completed.length} complete`}>
      {Array.from({ length: total }).map((_, i) => {
        const day = i + 1;
        const isCompleted = completed.includes(day);
        const isCurrent = day === current;
        return <View key={day} style={[styles.petal, isCompleted && styles.completed, isCurrent && styles.current]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'center',
  },
  petal: {
    width: 12,
    height: 12,
    borderTopLeftRadius: 1,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 1,
    backgroundColor: colors.paperSunken,
  },
  completed: {
    backgroundColor: colors.leaf,
  },
  current: {
    backgroundColor: colors.gold,
    transform: [{ scale: 1.25 }],
  },
});
