// GAME 10 — SEE THE GOOD (The Positive Lens)
// A camera-viewfinder puzzle: the first interpretation appears in focus;
// rotating the lens ring brings balanced alternatives out of the blur. The
// original feeling always stays valid. Gratitude is invited, never required.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { useReducedMotion } from '../../design-system/motion/useReducedMotion';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import { createRng, seedFrom } from '../engine/prng';
import type { SeeTheGoodLevel } from '../engine/types';
import { ReflectionSheet } from '../ui/ReflectionSheet';
import { SharedGameShell, useGameTelemetry, type GameEventFn } from '../ui/SharedGameShell';
import {
  GameBody,
  GameChoiceCard,
  GameEyebrow,
  GameQuestion,
  GameTitle,
  InfoBanner,
  SkipTextButton,
  type GameMeta,
} from '../ui/shared';

type Phase = 'welcome' | 'scene' | 'gratitude' | 'reflection';

export function Game10SeeTheGood({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: SeeTheGoodLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [initialPicked, setInitialPicked] = useState<string | null>(null);
  const [rotated, setRotated] = useState(false);
  const [alternative, setAlternative] = useState<string | null>(null);
  const [gratitude, setGratitude] = useState<string | null>(null);

  const scenes = useMemo(
    () => createRng(seedFrom(level.gameId, levelNumber, 'lens')).shuffled(level.scenes),
    [level.gameId, levelNumber, level.scenes],
  );
  const scene = scenes[sceneIdx];

  // Blur-to-sharp reveal: the alternatives start soft and snap into focus.
  const focus = useSharedValue(0);
  React.useEffect(() => {
    if (rotated) {
      focus.value = withDelay(reduced ? 0 : 200, withSpring(1, { stiffness: 260, damping: 26 }));
    } else {
      focus.value = withTiming(0, { duration: 150 });
    }
  }, [rotated, reduced, focus]);
  const altStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.65 * focus.value,
    transform: [{ scale: 1.04 - 0.04 * focus.value }],
  }));

  const rotateLens = () => {
    setRotated(true);
    void Haptics.selectionAsync().catch(() => undefined);
    onEvent('choice', 'lens-rotated');
    track('choice', 'lens-rotated');
  };

  const nextScene = () => {
    setInitialPicked(null);
    setRotated(false);
    setAlternative(null);
    if (sceneIdx + 1 < scenes.length) setSceneIdx(sceneIdx + 1);
    else setPhase('gratitude');
  };

  const initialOptions = useMemo(() => [scene.initial], [scene.initial]);

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'welcome'
          ? 'Welcome'
          : phase === 'scene'
            ? `Scene ${sceneIdx + 1} of ${scenes.length}`
            : phase === 'gratitude'
              ? 'Gratitude moment'
              : 'Reflection'
      }
      progress={
        phase === 'welcome'
          ? 0
          : phase === 'scene'
            ? ((sceneIdx + (rotated ? 0.6 : 0.25)) / scenes.length) * 0.8
            : phase === 'gratitude'
              ? 0.9
              : 1
      }
      onSkip={phase === 'scene' ? nextScene : phase === 'gratitude' ? () => setPhase('reflection') : undefined}
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.viewfinder}>
            <View style={styles.vfFrame}>
              <View style={styles.vfCornerTL} />
              <View style={styles.vfCornerBR} />
              <View style={styles.vfRing}>
                <Ionicons name="camera-outline" size={26} color={colors.paper} accessible={false} />
              </View>
            </View>
          </View>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button
            title="Look through the lens"
            onPress={() => setPhase('scene')}
            color={meta.accent}
            style={styles.cta}
          />
        </StaggerInView>
      ) : null}

      {phase === 'scene' ? (
        <View key={`scene-${sceneIdx}`}>
          <StaggerInView>
            <View style={styles.sceneFrame}>
              <View style={styles.sceneCornerTL} />
              <View style={styles.sceneCornerBR} />
              <GameEyebrow accent={meta.accent}>{`Scene ${sceneIdx + 1} — through your lens`}</GameEyebrow>
              <Text style={styles.sceneText}>{scene.situation}</Text>
            </View>
          </StaggerInView>
          {!rotated ? (
            <>
              <GameQuestion>What is your first thought?</GameQuestion>
              {initialOptions.map((o, i) => (
                <GameChoiceCard
                  key={o}
                  label={o}
                  index={i}
                  accent={meta.accent}
                  onPress={() => {
                    setInitialPicked(o);
                    onEvent('choice', 'initial-reaction');
                    track('choice', 'initial-reaction');
                  }}
                />
              ))}
              {initialPicked ? (
                <PopInView>
                  <View style={styles.retainNote}>
                    <Ionicons name="heart-outline" size={16} color={colors.clay} accessible={false} />
                    <Text style={styles.retainText}>
                      That reaction is valid, and it can stay. The lens just adds a second frame.
                    </Text>
                  </View>
                  <Button title="Rotate the lens" onPress={rotateLens} color={meta.accent} style={styles.cta} />
                </PopInView>
              ) : (
                <SkipTextButton
                  label="Skip this scene"
                  onPress={() => {
                    onEvent('skip');
                    track('skip');
                    nextScene();
                  }}
                />
              )}
            </>
          ) : (
            <>
              <GameQuestion>What else could be true — without pretending the disappointment is not real?</GameQuestion>
              <Animated.View style={altStyle}>
                {scene.alternatives.map((a, i) => (
                  <GameChoiceCard
                    key={a}
                    label={a}
                    index={i}
                    accent={colors.leaf}
                    selected={alternative === a}
                    onPress={() => {
                      setAlternative(a);
                      void Haptics.selectionAsync().catch(() => undefined);
                    }}
                  />
                ))}
              </Animated.View>
              {alternative ? (
                <PopInView>
                  <View style={styles.bothRow}>
                    <Text
                      style={styles.bothText}
                    >{`Held together: “${initialPicked}” and “${alternative}” — both can be true.`}</Text>
                  </View>
                  <Button
                    title={sceneIdx + 1 < scenes.length ? 'Next scene' : 'One small moment'}
                    onPress={nextScene}
                    color={meta.accent}
                    style={styles.cta}
                  />
                </PopInView>
              ) : null}
            </>
          )}
        </View>
      ) : null}

      {phase === 'gratitude' ? (
        <View>
          <StaggerInView>
            <GameQuestion>{level.gratitude.prompt}</GameQuestion>
            <InfoBanner>“Nothing comes to mind” is a full, respected answer here.</InfoBanner>
          </StaggerInView>
          {level.gratitude.options.map((o, i) => (
            <GameChoiceCard
              key={o}
              label={o}
              index={i}
              accent={meta.accent}
              selected={gratitude === o}
              onPress={() => {
                setGratitude(o);
                void Haptics.selectionAsync().catch(() => undefined);
              }}
            />
          ))}
          <GameChoiceCard
            label={level.gratitude.nothingOption}
            index={level.gratitude.options.length}
            accent={colors.inkMuted}
            selected={gratitude === level.gratitude.nothingOption}
            onPress={() => {
              setGratitude(level.gratitude.nothingOption);
              onEvent('choice', 'gratitude:none');
              track('choice', 'gratitude:none');
            }}
          />
          <Button
            title="Close today’s lens"
            onPress={() => setPhase('reflection')}
            color={meta.accent}
            style={styles.cta}
          />
        </View>
      ) : null}

      {phase === 'reflection' ? (
        <ReflectionSheet
          completion={level.finish.completion}
          reflectionPrompt={level.finish.reflectionPrompt}
          tryIt={
            gratitude && gratitude !== level.gratitude.nothingOption
              ? `A small moment to notice again: ${gratitude}`
              : level.finish.tryIt
          }
          ctaLabel="Save a small moment"
          onNext={onNextLevel}
          onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
          accent={meta.accent}
        />
      ) : null}
    </SharedGameShell>
  );
}

const styles = StyleSheet.create({
  viewfinder: { alignItems: 'center', marginVertical: spacing.lg },
  vfFrame: {
    width: 200,
    height: 140,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: colors.surfaceTint,
  },
  vfCornerTL: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 22,
    height: 22,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: colors.inkMuted,
    borderTopLeftRadius: 6,
  },
  vfCornerBR: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 22,
    height: 22,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: colors.inkMuted,
    borderBottomRightRadius: 6,
  },
  vfRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sceneFrame: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    position: 'relative',
  },
  sceneCornerTL: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 16,
    height: 16,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: metaGray(),
    borderTopLeftRadius: 4,
  },
  sceneCornerBR: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 16,
    height: 16,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: metaGray(),
    borderBottomRightRadius: 4,
  },
  sceneText: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  retainNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.paperSunken,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  retainText: { ...type.caption, color: colors.inkMuted, flex: 1 },
  bothRow: {
    borderWidth: 1,
    borderColor: colors.leaf,
    borderRadius: radius.md,
    backgroundColor: colors.leafSoft,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  bothText: { ...type.body, color: colors.leafInk },
  cta: { marginTop: spacing.lg },
});

function metaGray(): string {
  return colors.inkMuted;
}
