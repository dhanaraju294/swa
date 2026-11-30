// GAME 6 — FIND YOUR CALM (Thought Clouds)
// Thoughts drift across a serene sky. Sort them by drag or by tap into
// three landing zones, choose one helpful action per influence-thought,
// then an entirely optional calming pause — breathing halo or 5-things
// grounding, skippable at every instant. Sound: none, by default.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { useReducedMotion } from '../../design-system/motion/useReducedMotion';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import { createRng, seedFrom } from '../engine/prng';
import type { FindYourCalmLevel, ThoughtCloud } from '../engine/types';
import { ReflectionSheet } from '../ui/ReflectionSheet';
import { SharedGameShell, useGameTelemetry, type GameEventFn } from '../ui/SharedGameShell';
import {
  GameBody,
  GameEyebrow,
  GameQuestion,
  GameTitle,
  InfoBanner,
  SkipTextButton,
  type GameMeta,
} from '../ui/shared';

export const ZONES = ['I can influence this', 'I cannot control this fully', 'I need more information'] as const;
export type Zone = (typeof ZONES)[number];

type Phase = 'welcome' | 'sorting' | 'actions' | 'pause' | 'reflection';

export function Game06FindYourCalm({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: FindYourCalmLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFnAlias;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const reduced = useReducedMotion();
  const { width } = useWindowDimensions();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [sorted, setSorted] = useState<Record<number, Zone>>({});
  const [activeCloud, setActiveCloud] = useState<number | null>(null);
  const [actions, setActions] = useState<Record<number, string>>({});
  const [pauseMode, setPauseMode] = useState<'breath' | 'grounding' | null>(null);

  const clouds: ThoughtCloud[] = useMemo(
    () => createRng(seedFrom(level.gameId, levelNumber, 'order')).shuffled(level.clouds),
    [level.gameId, levelNumber, level.clouds],
  );

  const zoneRefs = useRef<Record<string, { y: number; height: number }>>({});
  const dragY = useSharedValue(0);
  const dragX = useSharedValue(0);
  const dragIndex = useSharedValue(-1);
  const startY = useSharedValue(0);
  const startX = useSharedValue(0);

  const assign = (cloudIdx: number, zone: Zone) => {
    setSorted((s) => ({ ...s, [cloudIdx]: zone }));
    onEvent('choice', `zone:${zone}`);
    track('choice', `zone:${ZONES.indexOf(zone)}`);
    void Haptics.selectionAsync().catch(() => undefined);
  };

  const allSorted = clouds.every((_, i) => sorted[i] !== undefined);
  const influenceClouds = clouds.map((c, i) => ({ c, i })).filter(({ i }) => sorted[i] === ZONES[0]);

  const resolveDrop = (cloudIdx: number, endY: number) => {
    let best: Zone | null = null;
    let bestDist = Infinity;
    for (const z of ZONES) {
      const frame = zoneRefs.current[z];
      if (!frame) continue;
      const center = frame.y + frame.height / 2;
      const dist = Math.abs(endY - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = z;
      }
    }
    if (best) assign(cloudIdx, best);
    setActiveCloud(null);
    dragY.value = withSpring(0);
    dragX.value = withSpring(0);
    dragIndex.value = -1;
  };

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([-8, 8])
        .onStart((e) => {
          startY.value = e.absoluteY;
          startX.value = e.absoluteX;
        })
        .onUpdate((e) => {
          dragY.value = e.translationY;
          dragX.value = e.translationX;
        })
        .onEnd((e) => {
          const endY = startY.value + e.translationY;
          const idx = dragIndex.value;
          runOnJS(resolveDrop)(idx, endY);
          void startX.value;
        }),
    // resolveDrop closes over state setters; stable enough for gesture lifetime

    [],
  );

  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value }, { translateX: dragX.value }],
    zIndex: dragIndex.value >= 0 ? 20 : 1,
  }));

  // Breathing halo: 4s in, 4s out. Still under Reduce Motion.
  const breath = useSharedValue(0);
  React.useEffect(() => {
    if (phase === 'pause' && pauseMode === 'breath' && !reduced) {
      breath.value = withRepeat(withTiming(1, { duration: 4000 }), -1, true);
    } else {
      breath.value = withTiming(0, { duration: 300 });
    }
  }, [phase, pauseMode, reduced, breath]);
  const breathStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.28 * breath.value }],
    opacity: 0.5 + 0.2 * breath.value,
  }));

  const stepNum =
    phase === 'welcome'
      ? 0
      : phase === 'sorting'
        ? Object.keys(sorted).length / clouds.length
        : phase === 'actions'
          ? 1.2
          : phase === 'pause'
            ? 1.5
            : 2;
  const influenceCount = Math.max(1, influenceClouds.length);

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'welcome'
          ? 'Welcome'
          : phase === 'sorting'
            ? `Sorting · ${Object.keys(sorted).length} of ${clouds.length}`
            : phase === 'actions'
              ? 'Helpful actions'
              : phase === 'pause'
                ? 'Optional pause'
                : 'Reflection'
      }
      progress={phase === 'sorting' ? Math.min(1, stepNum) : stepNum / 2}
      onSkip={
        phase === 'pause'
          ? () => {
              onEvent('pause-skipped');
              track('pause-skipped');
              setPhase('reflection');
            }
          : phase === 'actions'
            ? () => setPhase('pause')
            : undefined
      }
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.skyBanner}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.decorCloud,
                  { top: 14 + i * 12, left: 24 + i * 40, width: 60 + i * 18, opacity: 0.5 - i * 0.12 },
                ]}
              />
            ))}
          </View>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button title="Look at the sky" onPress={() => setPhase('sorting')} color={meta.accent} style={styles.cta} />
        </StaggerInView>
      ) : null}

      {phase === 'sorting' ? (
        <GestureDetector gesture={pan}>
          <View>
            <StaggerInView>
              <GameQuestion>
                Move each thought where it fits best for you — drag it, or tap the thought and tap a zone. Some thoughts
                fit more than one place.
              </GameQuestion>
            </StaggerInView>
            <View style={styles.cloudField}>
              {clouds.map((cloud, i) => {
                const zone = sorted[i];
                const isDragging = activeCloud === i;
                return (
                  <Animated.View key={cloud.text} style={isDragging ? [styles.cloudWrap, dragStyle] : styles.cloudWrap}>
                    <PressableScale
                      onPressIn={() => {
                        dragIndex.value = i;
                      }}
                      onPress={() => {
                        void Haptics.selectionAsync().catch(() => undefined);
                        setActiveCloud(isDragging ? null : i);
                        if (!isDragging) dragIndex.value = -1;
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Thought: ${cloud.text}. ${zone ? `Sorted to ${zone}.` : 'Tap a zone below to sort it.'}`}
                      style={[
                        styles.cloud,
                        {
                          borderColor: zone ? meta.accent : colors.hairline,
                          backgroundColor: zone ? colors.surfaceTint : colors.surface,
                          width: Math.min(width - 100, 320),
                        },
                      ]}
                    >
                      <Ionicons name="cloud-outline" size={16} color={colors.sky} accessible={false} />
                      <Text style={styles.cloudText}>{cloud.text}</Text>
                      {zone ? <Text style={[styles.cloudZone, { color: meta.accent }]}>{zone}</Text> : null}
                    </PressableScale>
                  </Animated.View>
                );
              })}
            </View>
            {activeCloud !== null ? (
              <StaggerInView index={0}>
                <Text style={styles.pickHint}>Where does this thought belong today?</Text>
                {ZONES.map((z, i) => (
                  <View
                    key={z}
                    onLayout={(e) =>
                      (zoneRefs.current[z] = { y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })
                    }
                  >
                    <PressableScale
                      onPress={() => assign(activeCloud, z)}
                      accessibilityRole="button"
                      accessibilityLabel={`Sort into ${z}`}
                      style={[styles.zoneBtn, { borderColor: i === 2 ? colors.sky : meta.accent }]}
                    >
                      <Ionicons
                        name={
                          i === 0 ? 'hand-left-outline' : i === 1 ? 'hand-right-outline' : 'information-circle-outline'
                        }
                        size={16}
                        color={i === 2 ? colors.sky : meta.accent}
                        accessible={false}
                      />
                      <Text style={[styles.zoneText, { color: i === 2 ? colors.sky : meta.accent }]}>{z}</Text>
                    </PressableScale>
                  </View>
                ))}
                <SkipTextButton label="Put it back" onPress={() => setActiveCloud(null)} />
              </StaggerInView>
            ) : (
              <StaggerInView index={clouds.length}>
                <InfoBanner>Tap a thought, then tap a zone — or simply drag it there.</InfoBanner>
                {allSorted ? (
                  <Button
                    title="Choose helpful actions"
                    onPress={() => setPhase('actions')}
                    color={meta.accent}
                    style={styles.cta}
                  />
                ) : null}
              </StaggerInView>
            )}
          </View>
        </GestureDetector>
      ) : null}

      {phase === 'actions' ? (
        <View key="actions">
          <StaggerInView>
            <GameQuestion>For thoughts you can influence — what is one helpful action?</GameQuestion>
          </StaggerInView>
          {influenceClouds.length === 0 ? (
            <StaggerInView>
              <GameBody>
                Nothing landed in the influence zone today, and that is an honest sorting. The pause below still counts.
              </GameBody>
              <Button
                title="Continue to the pause"
                onPress={() => setPhase('pause')}
                color={meta.accent}
                style={styles.cta}
              />
            </StaggerInView>
          ) : (
            influenceClouds.map(({ c, i }) => (
              <View key={c.text} style={styles.actionGroup}>
                <Text style={styles.actionCloud}>{c.text}</Text>
                {c.actions.map((a, j) => (
                  <GameChoiceRow
                    key={a}
                    label={a}
                    index={j}
                    accent={meta.accent}
                    selected={actions[i] === a}
                    onPress={() => {
                      setActions((prev) => ({ ...prev, [i]: a }));
                      void Haptics.selectionAsync().catch(() => undefined);
                    }}
                  />
                ))}
              </View>
            ))
          )}
          {influenceClouds.length > 0 ? (
            <Button
              title={influenceClouds.every(({ i }) => actions[i]) ? 'On to the pause' : 'Continue (actions optional)'}
              onPress={() => setPhase('pause')}
              color={meta.accent}
              style={styles.cta}
            />
          ) : null}
        </View>
      ) : null}

      {phase === 'pause' ? (
        <View>
          <StaggerInView>
            <GameQuestion>If you want, take one slow breath. You can skip this at any time.</GameQuestion>
          </StaggerInView>
          <View style={styles.pauseRow}>
            <PressableScale
              onPress={() => {
                setPauseMode(pauseMode === 'breath' ? null : 'breath');
                onEvent('pause-used', 'breath');
                track('pause-used', 'breath');
              }}
              accessibilityRole="button"
              accessibilityLabel="Breathing pause"
              style={[
                styles.pauseCard,
                {
                  borderColor: meta.accent,
                  backgroundColor: pauseMode === 'breath' ? colors.surfaceTint : colors.surface,
                },
              ]}
            >
              <Animated.View style={[styles.halo, breathStyle]}>
                <View style={[styles.haloCore, { backgroundColor: colors.sky }]} />
              </Animated.View>
              <Text style={styles.pauseTitle}>One slow breath</Text>
              <Text style={styles.pauseBody}>
                {reduced ? 'Follow your own pace — in, and out.' : 'In as it widens. Out as it settles.'}
              </Text>
            </PressableScale>
            <PressableScale
              onPress={() => {
                setPauseMode(pauseMode === 'grounding' ? null : 'grounding');
                onEvent('pause-used', 'grounding');
                track('pause-used', 'grounding');
              }}
              accessibilityRole="button"
              accessibilityLabel="Notice five things around you"
              style={[
                styles.pauseCard,
                {
                  borderColor: colors.leaf,
                  backgroundColor: pauseMode === 'grounding' ? colors.surfaceTint : colors.surface,
                },
              ]}
            >
              <Ionicons name="leaf-outline" size={30} color={colors.leaf} accessible={false} />
              <Text style={styles.pauseTitle}>Notice 5 things</Text>
              <Text style={styles.pauseBody}>Name five things around you, slowly, in your head.</Text>
            </PressableScale>
          </View>
          <SkipTextButton
            label="Skip the pause"
            onPress={() => {
              onEvent('pause-skipped');
              track('pause-skipped');
              setPhase('reflection');
            }}
          />
          <Button title="Continue" onPress={() => setPhase('reflection')} color={meta.accent} style={styles.cta} />
        </View>
      ) : null}

      {phase === 'reflection' ? (
        <ReflectionSheet
          completion={level.finish.closing}
          reflectionPrompt={level.finish.reflectionPrompt}
          tryIt={level.finish.tryIt}
          ctaLabel="Save my one next step"
          onNext={onNextLevel}
          onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
          accent={meta.accent}
        />
      ) : null}
    </SharedGameShell>
  );
}

function GameChoiceRow({
  label,
  index,
  accent,
  selected = false,
  onPress,
}: {
  label: string;
  index: number;
  accent: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <StaggerInView index={index}>
      <PressableScale
        onPress={onPress}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        style={[
          styles.choiceRow,
          {
            borderColor: selected ? accent : colors.hairline,
            backgroundColor: selected ? colors.surfaceTint : colors.surface,
          },
        ]}
      >
        <Text style={styles.choiceRowText}>{label}</Text>
        {selected ? <Ionicons name="checkmark" size={16} color={accent} accessible={false} /> : null}
      </PressableScale>
    </StaggerInView>
  );
}

type GameEventFnAlias = (
  kind: 'choice' | 'skip' | 'rewrite' | 'replay' | 'pause-used' | 'pause-skipped' | 'familiarity' | 'level-complete',
  category?: string,
) => void;

const styles = StyleSheet.create({
  skyBanner: {
    height: 90,
    borderRadius: radius.md,
    backgroundColor: colors.sky,
    opacity: 0.5,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  decorCloud: { position: 'absolute', height: 18, borderRadius: 9, backgroundColor: colors.paper },
  cloudField: { marginVertical: spacing.md },
  cloudWrap: { alignItems: 'center', marginBottom: spacing.md },
  cloud: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    minHeight: 56,
  },
  cloudText: { ...type.headline, flex: 1 },
  cloudZone: { fontFamily: 'Nunito_600SemiBold', fontSize: 11, lineHeight: 15 },
  pickHint: { ...type.caption, color: colors.inkMuted, marginTop: spacing.sm },
  zoneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: radius.md,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
  },
  zoneText: { fontFamily: 'Nunito_700Bold', fontSize: 14, lineHeight: 19, flex: 1 },
  actionGroup: {
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.paperSunken,
  },
  actionCloud: { ...type.caption, color: colors.inkMuted, marginBottom: spacing.sm },
  pauseRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  pauseCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
    minHeight: 190,
  },
  halo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.sky,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  haloCore: { width: 22, height: 22, borderRadius: 11 },
  pauseTitle: { ...type.headline },
  pauseBody: { ...type.caption, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.xs },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: radius.md,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  choiceRowText: { ...type.headline, flex: 1 },
  cta: { marginTop: spacing.lg },
});
