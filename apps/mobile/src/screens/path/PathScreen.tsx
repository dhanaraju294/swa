import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PathMap } from './PathMap';
import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { SkeletonPulse } from '../../design-system/motion';
import { layout, colors, spacing, radius } from '../../design-system/tokens';
import { useDailyCatalog } from '../../hooks/useDailyJourney';

export default function PathScreen() {
  const router = useRouter();
  const focused = useIsFocused();
  const {
    catalog,
    loading,
    refresh,
    exerciseDay,
    exerciseCompletedDays,
    statusByDay,
    total,
    exerciseNextLocked: nextDayLocked,
  } = useDailyCatalog();

  // Refresh when the tab gains focus (coming back from an exercise).
  useEffect(() => {
    if (focused) refresh();
  }, [focused, refresh]);

  const openExercise = useCallback(
    (day?: number) => {
      const saved = day != null && Boolean(statusByDay[day]?.exercise);
      const selectedDay = day != null && (day <= exerciseDay || saved) ? day : exerciseDay;
      router.push({ pathname: '/session', params: { day: String(selectedDay), part: 'exercise' } });
    },
    [router, exerciseDay, statusByDay],
  );

  const openDay = useCallback(
    (day: number) => {
      if (day <= exerciseDay || statusByDay[day]?.exercise) openExercise(day);
    },
    [openExercise, exerciseDay, statusByDay],
  );

  if (loading && !catalog) {
    return (
      <SafeAreaView style={styles.center} edges={['top']}>
        <View style={{ width: '100%', maxWidth: 360 }}>
          <SkeletonPulse width={120} height={20} radius={8} />
          <SkeletonPulse height={280} radius={20} style={{ marginTop: 20 }} />
          <SkeletonPulse height={72} radius={16} style={{ marginTop: 20 }} />
        </View>
        <Text style={styles.muted} accessibilityLabel="Loading your path">
          Opening your path…
        </Text>
      </SafeAreaView>
    );
  }

  if (!catalog) {
    return (
      <SafeAreaView style={styles.center} edges={['top']}>
        <Text style={styles.title}>The path is taking a moment.</Text>
        <Text style={styles.muted}>Your saved progress is safe. Check your connection, then try again.</Text>
        <Button title="Try again" onPress={refresh} style={{ marginTop: spacing.lg }} />
      </SafeAreaView>
    );
  }

  const exerciseDone = Boolean(statusByDay[exerciseDay]?.exercise);
  const allExercisesDone = exerciseCompletedDays.length === total;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Path</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.content, styles.centered]} showsVerticalScrollIndicator={false}>
        <Text style={styles.mapHead}>Your exercises, one winding road</Text>
        <PathMap catalog={catalog} exerciseDay={exerciseDay} statusByDay={statusByDay} onPressDay={openDay} />
        <Text style={styles.foot}>
          Exercises {exerciseCompletedDays.length}/{total} complete
        </Text>
        {nextDayLocked ? (
          <Text style={styles.lockNote}>
            Day {exerciseDay} is complete. Day {exerciseDay + 1} opens tomorrow.
          </Text>
        ) : null}

        <PressableScale
          onPress={() => openExercise()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={`${allExercisesDone ? 'Review' : 'Open'} exercise, Day ${exerciseDay}. ${exerciseDone ? 'Complete' : 'Still open'}.`}
          accessibilityHint="Exercise progress is separate from reflections. You stay on the current day until the exercise is complete, and the next day opens the following day."
          style={styles.exerciseCardWrap}
        >
          <View style={styles.exerciseCard}>
            <View style={styles.exerciseIcon}>
              <Ionicons name="leaf" size={20} color={colors.leafInk} accessible={false} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.exerciseTitle}>
                {allExercisesDone ? 'Review exercises' : `Exercise · Day ${exerciseDay}`}
              </Text>
              <Text style={styles.exerciseSub}>
                {allExercisesDone
                  ? `All ${total} exercises are complete.`
                  : nextDayLocked
                    ? `Completed. Day ${exerciseDay + 1} opens tomorrow.`
                    : `${exerciseDone ? 'Completed' : 'Still open'}. Finish this exercise to unlock the next day.`}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.inkMuted}
              accessible={false}
              style={{ marginLeft: 4 }}
            />
          </View>
        </PressableScale>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centered: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },

  container: { flex: 1, backgroundColor: colors.paper },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
    padding: spacing.xl,
  },
  title: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'center',
  },
  muted: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
    marginTop: 8,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingBottom: 4,
  },
  headerTitle: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.ink,
  },
  content: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  mapHead: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  foot: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: 8,
    fontVariant: ['tabular-nums'],
  },
  lockNote: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: colors.leafInk,
    textAlign: 'center',
    marginBottom: 8,
  },
  exerciseCardWrap: {
    marginTop: spacing.lg,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: spacing.lg,
  },
  exerciseIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.leafSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseTitle: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  exerciseSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
    marginTop: 4,
  },
});
