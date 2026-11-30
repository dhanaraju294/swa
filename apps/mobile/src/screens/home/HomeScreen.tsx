import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SproutMascot } from '../../components/SproutMascot';
import { Button } from '../../design-system/Button';
import { Card } from '../../design-system/Card';
import { EyebrowLabel } from '../../design-system/EyebrowLabel';
import { PressableScale } from '../../design-system/PressableScale';
import { AnimatedNumber, StaggerInView } from '../../design-system/motion';
import { layout, colors, spacing, radius } from '../../design-system/tokens';
import { isoDay } from '../../hooks/appIcon';
import { useStreak } from '../../hooks/useAwareness';
import { useDailyCatalog, useDailyDay } from '../../hooks/useDailyJourney';
import { useProfile } from '../../hooks/useProfile';
import { useLatestSpotCheckin } from '../../hooks/useSpotCheckins';
import { streakMoodFor, streakMoodLabel } from '../../journey/streakMood';
import type { JourneyPart } from '../../journey/types';
import type { Streak } from '../../native/InwardEngine';
import { syncStreakWidget } from '../../widgets/streakWidget';

const greetingFor = (hours: number) => (hours < 12 ? 'Good morning' : hours < 18 ? 'Good afternoon' : 'Good evening');

// Part-of-day markers: the hue means the time of day, nothing else.
const PART_META: Record<JourneyPart, { icon: string; tint: string; ink: string }> = {
  morning: { icon: 'sunny', tint: colors.goldSoft, ink: colors.goldInk },
  exercise: { icon: 'leaf', tint: colors.leafSoft, ink: colors.leafInk },
  evening: { icon: 'moon', tint: colors.duskSoft, ink: colors.dusk },
};

const PARTS: JourneyPart[] = ['morning', 'exercise', 'evening'];

const dateLineFor = (now: Date) =>
  now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

export default function HomeScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const hasFocusedBefore = useRef(false);
  const [now, setNow] = useState(() => new Date());
  const { data: profile } = useProfile();
  const { data: streak, loading: streakLoading, refresh: refreshStreak } = useStreak();
  const { data: spotCheckin, loading: spotCheckinLoading, refresh: refreshSpotCheckin } = useLatestSpotCheckin();
  const {
    catalog,
    exerciseDay,
    reflectionDay,
    statusByDay,
    total,
    exerciseCompletedDays,
    reflectionCompletedDays,
    exerciseNextLocked,
    reflectionNextLocked,
    exerciseAllDone,
    reflectionAllDone,
    refresh,
  } = useDailyCatalog();
  const { content: reflectionContent } = useDailyDay(reflectionDay);
  const { content: exerciseContent } = useDailyDay(exerciseDay);

  useEffect(() => {
    if (isFocused) {
      refreshStreak();
      refresh();
      if (hasFocusedBefore.current) refreshSpotCheckin();
      hasFocusedBefore.current = true;
    }
  }, [isFocused, refresh, refreshSpotCheckin, refreshStreak]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // Finishing a day in either flow today means the user showed up today, so
  // The rhythm badge and widget must never read it as a lapsed rhythm while that
  // flow's next day is locked.
  const nextDayLocked = exerciseNextLocked || reflectionNextLocked;
  const allDaysDone = exerciseAllDone && reflectionAllDone;
  const todayUtc = isoDay(now);
  const effectiveStreak = useMemo<Streak | null | undefined>(() => {
    if (!nextDayLocked || !streak || streak.lastActiveDate === todayUtc) return streak;
    return { ...streak, currentStreak: Math.max(1, streak.currentStreak), lastActiveDate: todayUtc };
  }, [nextDayLocked, streak, todayUtc]);

  useEffect(() => {
    if (streakLoading) return;
    syncStreakWidget(effectiveStreak).catch((error) => console.warn('Failed to sync streak widget:', error));
  }, [effectiveStreak, streakLoading]);

  const reflectionStatus = statusByDay[reflectionDay];
  const exerciseStatus = statusByDay[exerciseDay];
  const reflectionPartsDone = Number(Boolean(reflectionStatus?.morning)) + Number(Boolean(reflectionStatus?.evening));
  const greeting = greetingFor(now.getHours());
  const name = profile?.displayName?.trim();

  const open = (part: JourneyPart) => {
    const day = part === 'exercise' ? exerciseDay : reflectionDay;
    router.push({ pathname: '/session', params: { day: String(day), part } });
  };

  const titleFor = (part: JourneyPart): string => {
    const content = part === 'exercise' ? exerciseContent : reflectionContent;
    const session = part === 'morning' ? content?.morning : part === 'exercise' ? content?.exercise : content?.evening;
    const day = part === 'exercise' ? exerciseDay : reflectionDay;
    return (
      session?.title ||
      catalog?.days.find((d) => d.day === day)?.theme ||
      (part === 'exercise' ? 'Practice' : part === 'morning' ? 'Morning reflection' : 'Evening reflection')
    );
  };

  const statusFor = (part: JourneyPart) =>
    part === 'exercise' ? Boolean(exerciseStatus?.exercise) : Boolean(reflectionStatus?.[part]);

  const dayFor = (part: JourneyPart) => (part === 'exercise' ? exerciseDay : reflectionDay);

  const mascotMood = streakMoodFor(effectiveStreak, now);
  const streakValue = streakLoading ? null : mascotMood === 'sad' ? 0 : (effectiveStreak?.currentStreak ?? 0);
  const longest = streakLoading ? '—' : String(effectiveStreak?.longestStreak ?? 0);
  const moodBadgeLabel = allDaysDone
    ? 'Journey complete'
    : nextDayLocked
      ? 'Nicely done today'
      : streakMoodLabel(mascotMood);
  const unfinishedNote =
    mascotMood === 'sad' && !nextDayLocked
      ? `Your next step is waiting. Reflections Day ${reflectionDay} and Exercise Day ${exerciseDay} are still waiting for you — finish them to move forward.`
      : null;
  const lockLines = [
    reflectionNextLocked
      ? `Reflections Day ${reflectionDay} is complete — Day ${reflectionDay + 1} opens tomorrow.`
      : null,
    exerciseNextLocked ? `Exercise Day ${exerciseDay} is complete — Day ${exerciseDay + 1} opens tomorrow.` : null,
  ].filter((line): line is string => Boolean(line));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, styles.centered]}>
        {/* Top row: menu + bell */}
        <View style={styles.topRow}>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/journal')}
            hitSlop={10}
            style={styles.topIcon}
            accessibilityRole="button"
            accessibilityLabel="My Path"
            accessibilityHint="Opens your journey map"
          >
            <Ionicons name="menu" size={22} color={colors.ink} />
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/settings')}
            hitSlop={10}
            style={styles.topIcon}
            accessibilityRole="button"
            accessibilityLabel="Settings and reminders"
            accessibilityHint="Opens your profile, privacy, and reminder settings"
          >
            <Ionicons name="notifications-outline" size={22} color={colors.ink} />
          </TouchableOpacity>
        </View>

        {/* The title names the day; the greeting stays a quiet line. */}
        <Text style={styles.dateTitle}>{dateLineFor(now)}</Text>
        <Text style={styles.greetingSub}>
          {greeting}
          {name ? `, ${name}` : ''} — take a breath, you're exactly where you need to be.
        </Text>

        {/* Home stays gently idle. Rewards belong to successfully completed exercises. */}
        <StaggerInView index={0}>
          <View style={styles.illustrationCard}>
            <SproutMascot emotion="idle" size={220} active={isFocused} muted hapticsEnabled={false} />
            <View style={[styles.moodBadge, mascotMood === 'sad' && styles.moodBadgeSad]}>
              <View style={[styles.moodDot, mascotMood === 'sad' && styles.moodDotSad]} />
              <Text style={styles.moodBadgeText}>{moodBadgeLabel}</Text>
            </View>
          </View>
        </StaggerInView>

        {/* Your rhythm */}
        <StaggerInView index={1}>
          <Card style={styles.rhythmCard}>
            <EyebrowLabel label="Your rhythm" />
            <View style={styles.rhythmRow}>
              <View style={{ flex: 1 }}>
                <AnimatedNumber
                  value={streakValue}
                  fontSize={44}
                  lineHeight={52}
                  color={colors.ink}
                  accessibilityLabel={
                    streakValue == null ? 'Your rhythm is loading' : `${streakValue} days showing up for yourself`
                  }
                />
                <Text style={styles.rhythmLabel}>days showing up for yourself</Text>
              </View>
              <View style={styles.rhythmMeta}>
                <Text style={styles.rhythmMetaLabel}>Longest</Text>
                <Text style={styles.rhythmMetaValue}>{longest} days</Text>
              </View>
            </View>
            <View style={styles.rhythmDivider} />
            <Text style={styles.rhythmNote}>
              Reflections and exercises move independently. Each stays on its current day until you complete it, and the
              next day opens tomorrow.
            </Text>
            <Text style={styles.flowProgressNote}>
              Reflections: Day {reflectionDay} · {reflectionCompletedDays.length}/{total} complete{'  '}
              Practice: Day {exerciseDay} · {exerciseCompletedDays.length}/{total} complete
            </Text>
          </Card>
        </StaggerInView>

        {unfinishedNote ? <Text style={styles.lockNote}>{unfinishedNote}</Text> : null}

        {lockLines.length > 0 || allDaysDone ? (
          <Card tint={colors.leafSoft} style={styles.lockCard}>
            <Text style={styles.lockTitle}>{allDaysDone ? 'You finished the whole journey' : 'Nicely done today'}</Text>
            {(allDaysDone ? ['Every day is complete. You can revisit any of them below.'] : lockLines).map((line) => (
              <Text key={line} style={styles.lockBody}>
                {line}
              </Text>
            ))}
            {allDaysDone ? null : <Text style={styles.lockBody}>Rest well — Sprout will be here.</Text>}
          </Card>
        ) : null}

        {/* The reflection pair and exercise each keep their own sequence day. */}
        <StaggerInView index={2}>
          <EyebrowLabel label="Continue your path" />
          <Card style={styles.pathCard} bordered>
            {PARTS.map((part, i) => {
              const meta = PART_META[part];
              const done = statusFor(part);
              const day = dayFor(part);
              return (
                <PressableScale
                  key={part}
                  onPress={() => open(part)}
                  accessibilityRole="button"
                  accessibilityLabel={`${done ? 'Review' : 'Start'} ${part === 'exercise' ? 'practice' : part + ' reflection'}, day ${day}: ${titleFor(part)}. ${done ? 'Completed.' : 'Open.'}`}
                  accessibilityHint="Opens this activity. Your reflection pair and practice progress independently."
                >
                  <View style={[styles.pathRow, i > 0 && styles.pathRowGap]}>
                    <View style={[styles.pathIcon, { backgroundColor: meta.tint }]}>
                      <Ionicons name={meta.icon as 'sunny' | 'leaf' | 'moon'} size={18} color={meta.ink} />
                    </View>
                    <View style={styles.pathText}>
                      <Text style={styles.pathTitle}>{titleFor(part)}</Text>
                      <Text style={[styles.pathSub, done && styles.pathSubDone]}>
                        {part === 'exercise' ? `Exercise Day ${day}` : `Reflection Day ${day}`} ·{' '}
                        {done ? 'Completed' : 'Ready when you are'}
                      </Text>
                    </View>
                    {done ? (
                      <View style={styles.pathCheck}>
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                      </View>
                    ) : (
                      <View style={styles.pathOpen}>
                        <Ionicons name="ellipse-outline" size={14} color={colors.inkMuted} />
                      </View>
                    )}
                  </View>
                </PressableScale>
              );
            })}
          </Card>
        </StaggerInView>

        {!spotCheckinLoading && !spotCheckin ? (
          <Card style={styles.firstCheckinCard} bordered>
            <EyebrowLabel label="A moment to pause" />
            <Text style={styles.firstCheckinTitle}>Take a 3–5 minute check-in</Text>
            <Text style={styles.firstCheckinBody}>
              Twelve short prompts to notice what feels true for you right now. No right answers, and no change to your
              daily-path progress.
            </Text>
            <Button
              title="Start inward check-in"
              onPress={() => router.push('/spot-checkin')}
              accessibilityHint="Opens a guided twelve-part check-in. Your daily path progress stays separate."
            />
          </Card>
        ) : null}

        <Text style={styles.dayMeta}>
          One day at a time · each flow's next day opens tomorrow once today's is complete
        </Text>
        <View style={{ height: 24 }} />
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

  safe: { flex: 1, backgroundColor: colors.paper },
  container: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.lg, paddingBottom: 112 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  topIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateTitle: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 30,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 20,
    lineHeight: 38,
  },
  greetingSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: colors.inkSoft,
    marginTop: 4,
    lineHeight: 20,
  },
  illustrationCard: {
    marginTop: 20,
    borderRadius: radius.lg,
    overflow: 'hidden',
    height: 232,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.goldSoft,
    position: 'relative',
  },
  moodBadge: {
    position: 'absolute',
    right: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  moodBadgeSad: { backgroundColor: 'rgba(255,255,255,0.8)' },
  moodDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.leaf },
  moodDotSad: { backgroundColor: colors.inkMuted },
  moodBadgeText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    lineHeight: 15,
    color: colors.ink,
  },
  rhythmCard: {
    padding: spacing.lg,
    marginTop: 20,
  },
  rhythmRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  rhythmNumber: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 44,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 52,
    fontVariant: ['tabular-nums'],
  },
  rhythmLabel: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
    marginTop: 4,
  },
  rhythmMeta: {
    alignItems: 'flex-end',
  },
  rhythmMetaLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkSoft,
  },
  rhythmMetaValue: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  rhythmDivider: {
    height: 1,
    backgroundColor: colors.hairlineSoft,
    marginTop: 12,
    marginBottom: 12,
  },
  rhythmNote: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
  },
  flowProgressNote: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },
  lockNote: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
    marginTop: 12,
  },
  lockCard: {
    padding: spacing.lg,
    marginTop: 12,
  },
  lockTitle: { fontFamily: 'Fraunces_600SemiBold', fontSize: 18, fontWeight: '600', color: colors.leafInk },
  lockBody: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 19,
    marginTop: 4,
  },
  firstCheckinCard: {
    padding: spacing.lg,
    marginTop: 20,
  },
  firstCheckinTitle: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 20,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 8,
  },
  firstCheckinBody: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
    marginTop: 4,
    marginBottom: 12,
  },
  pathCard: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 4,
    marginTop: 4,
  },
  pathRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  pathRowGap: {
    borderTopWidth: 1,
    borderTopColor: colors.hairlineSoft,
  },
  pathIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pathText: { flex: 1 },
  pathTitle: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  pathSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
    marginTop: 2,
  },
  pathSubDone: {
    color: colors.leafInk,
  },
  pathCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.leaf,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pathOpen: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayMeta: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: 16,
  },
});
