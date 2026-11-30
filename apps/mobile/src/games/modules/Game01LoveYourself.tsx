// GAME 1 — LOVE YOURSELF (Inner Critic vs Inner Friend)
// Pip's inner critic speaks in jagged bubbles; Pip's inner friend in soft
// rounded ones. The player picks the thought Pip might have, then helps Pip
// rewrite it kinder — believably, never cheerfully.

import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../design-system/Button';
import { StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, layout, radius, spacing, type } from '../../design-system/tokens';
import { createRng, seedFrom } from '../engine/prng';
import type { GameId, LoveYourselfLevel } from '../engine/types';
import { ReflectionSheet } from '../ui/ReflectionSheet';
import { SharedGameShell, useGameTelemetry, type GameEventFn } from '../ui/SharedGameShell';
import {
  GameChoiceCard,
  GameBody,
  GameEyebrow,
  GameQuestion,
  GameTitle,
  LevelPips,
  SharpBubble,
  SkipTextButton,
  SoftBubble,
  type GameMeta,
} from '../ui/shared';

type Card = { key: 'harsh' | 'neutral' | 'supportive'; label: string };

export function Game01LoveYourself({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: LoveYourselfLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const [phase, setPhase] = useState<'welcome' | 'scenes' | 'rewrite' | 'reflection'>('welcome');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [rewriteChosen, setRewriteChosen] = useState<string | null>(null);

  const scene = level.scenes[sceneIdx];
  const totalSteps = level.scenes.length + 2;
  const stepNum =
    phase === 'welcome'
      ? 0
      : phase === 'scenes'
        ? sceneIdx + 1
        : phase === 'rewrite'
          ? level.scenes.length + 1
          : totalSteps;

  // Card order permutes every level — never the same layout twice.
  const cards: Card[] = useMemo(() => {
    const rng = createRng(seedFrom(level.gameId, levelNumber, sceneIdx));
    return rng.shuffled([
      { key: 'harsh', label: scene.harsh },
      { key: 'neutral', label: scene.neutral },
      { key: 'supportive', label: scene.supportive },
    ] as Card[]);
  }, [level.gameId, levelNumber, sceneIdx, scene.harsh, scene.neutral, scene.supportive]);

  const rewriteOptions = useMemo(
    () => createRng(seedFrom(level.gameId, levelNumber, 'rewrite')).shuffled(level.rewrite.options),
    [level.gameId, levelNumber, level.rewrite.options],
  );

  const pick = (card: Card) => {
    setChosen(card.key);
    onEvent('choice', card.key);
    track('choice', card.key);
  };

  const advanceScene = () => {
    setChosen(null);
    if (sceneIdx + 1 < level.scenes.length) setSceneIdx(sceneIdx + 1);
    else setPhase('rewrite');
  };

  const skipScene = () => {
    onEvent('skip');
    track('skip');
    advanceScene();
  };

  const TAGS: Record<Card['key'], string> = {
    harsh: 'The inner critic',
    neutral: 'A fair observer',
    supportive: 'The inner friend',
  };

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'scenes'
          ? `Scene ${sceneIdx + 1} of ${level.scenes.length}`
          : phase === 'rewrite'
            ? 'Rewrite moment'
            : phase === 'reflection'
              ? 'Reflection'
              : 'Welcome'
      }
      progress={stepNum / totalSteps}
      onSkip={
        phase === 'scenes' || phase === 'rewrite'
          ? phase === 'rewrite'
            ? () => setPhase('reflection')
            : skipScene
          : undefined
      }
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.pipRow}>
            <View style={styles.pipFace}>
              <Text style={styles.pipFaceText}>Pip</Text>
            </View>
          </View>
          <SharpBubble text="It happens every time. Of course it does." />
          <SoftBubble text="One rough moment. That is all this was." />
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button title="Start" onPress={() => setPhase('scenes')} color={meta.accent} style={styles.cta} />
        </StaggerInView>
      ) : null}

      {phase === 'scenes' ? (
        <View key={`scene-${sceneIdx}`}>
          <StaggerInView index={0}>
            <View style={styles.situationCard}>
              <GameEyebrow accent={meta.accent}>{`Scene ${sceneIdx + 1}`}</GameEyebrow>
              <Text style={styles.situation}>{scene.situation}</Text>
            </View>
            <GameQuestion>{scene.ask}</GameQuestion>
            <Text style={styles.instruction}>
              Choose the thought that feels closest. There are no right or wrong answers.
            </Text>
          </StaggerInView>
          {chosen === null ? (
            cards.map((c, i) => (
              <GameChoiceCard
                key={c.key}
                label={c.label}
                tag={TAGS[c.key]}
                index={i + 1}
                accent={c.key === 'harsh' ? colors.clay : meta.accent}
                onPress={() => pick(c)}
              />
            ))
          ) : (
            <StaggerInView index={1}>
              {chosen === 'harsh' ? (
                <>
                  <SharpBubble text={scene.harsh} />
                  <SoftBubble text={scene.supportive} />
                  <GameBody>A fairer voice exists too. Both were in the room just now.</GameBody>
                </>
              ) : chosen === 'neutral' ? (
                <>
                  <Text style={styles.echoNeutral}>{scene.neutral}</Text>
                  <SoftBubble text={scene.supportive} />
                </>
              ) : (
                <>
                  <SoftBubble text={scene.supportive} />
                  <GameBody>That voice is worth keeping around.</GameBody>
                </>
              )}
              <SkipTextButton label="None of these feel right — skip this one." onPress={skipScene} />
              <Button
                title={sceneIdx + 1 < level.scenes.length ? 'Next scene' : 'Continue'}
                onPress={advanceScene}
                color={meta.accent}
                style={styles.cta}
              />
            </StaggerInView>
          )}
          {chosen === null ? (
            <LevelPips total={level.scenes.length} current={sceneIdx + 1} accent={meta.accent} />
          ) : null}
        </View>
      ) : null}

      {phase === 'rewrite' ? (
        <View>
          <StaggerInView>
            <GameEyebrow accent={meta.accent}>Rewrite moment</GameEyebrow>
            <SharpBubble text={level.rewrite.harshThought} />
            <GameQuestion>{level.rewrite.prompt}</GameQuestion>
          </StaggerInView>
          {rewriteChosen === null ? (
            <>
              {rewriteOptions.map((o, i) => (
                <GameChoiceCard
                  key={o}
                  label={o}
                  index={i + 1}
                  accent={meta.accent}
                  onPress={() => {
                    setRewriteChosen(o);
                    onEvent('rewrite');
                    track('rewrite');
                  }}
                />
              ))}
              <SkipTextButton
                label="Skip the rewrite"
                onPress={() => {
                  onEvent('skip');
                  track('skip');
                  setPhase('reflection');
                }}
              />
            </>
          ) : (
            <StaggerInView>
              <SoftBubble text={rewriteChosen} />
              <GameBody>Kinder, and still true. That is the whole trick.</GameBody>
              <Button title="Continue" onPress={() => setPhase('reflection')} color={meta.accent} style={styles.cta} />
            </StaggerInView>
          )}
        </View>
      ) : null}

      {phase === 'reflection' ? (
        <ReflectionSheet
          completion={level.reflection.completion}
          reflectionPrompt={level.reflection.prompt}
          tryIt={level.reflection.tryIt}
          ctaLabel="Try one kind sentence today"
          onNext={onNextLevel}
          onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
          accent={meta.accent}
        />
      ) : null}
    </SharedGameShell>
  );
}

const styles = StyleSheet.create({
  pipRow: { alignItems: 'center', marginBottom: spacing.lg },
  pipFace: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    maxWidth: layout.maxContentWidth,
  },
  pipFaceText: { fontFamily: 'Fraunces_600SemiBold', fontSize: 20, lineHeight: 26, color: colors.paper },
  situationCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  situation: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  instruction: { ...type.caption, color: colors.inkMuted, marginTop: spacing.xs },
  echoNeutral: {
    ...type.body,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  cta: { marginTop: spacing.lg },
});
