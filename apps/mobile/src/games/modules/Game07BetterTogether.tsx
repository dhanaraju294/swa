// GAME 7 — BETTER TOGETHER (Walk in Their Shoes)
// Two social stories, each seen from one side first. “See another
// perspective” rotates the stage and reveals possibilities — never facts —
// then the player chooses words that leave room for the other person.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import type { BetterTogetherLevel, PerspectiveStory } from '../engine/types';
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

type Phase = 'welcome' | 'observation' | 'perspectives' | 'communication' | 'action' | 'reflection';

export function Game07BetterTogether({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: BetterTogetherLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const [storyIdx, setStoryIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('welcome');
  const [chosenLine, setChosenLine] = useState<string | null>(null);
  const [chosenAction, setChosenAction] = useState<{ label: string; consequence: string } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [kept, setKept] = useState<string[]>([]);

  const story: PerspectiveStory = level.stories[storyIdx];
  const stories = useMemo(() => level.stories, [level.stories]);
  const stage = useSharedValue(0);
  const stageStyle = useAnimatedStyle(() => ({ transform: [{ rotateY: `${stage.value * 180}deg` }] }));

  const flip = () => {
    setFlipped(true);
    stage.value = withTiming(1, { duration: 500 });
    void Haptics.selectionAsync().catch(() => undefined);
    onEvent('choice', 'perspective-opened');
    track('choice', 'perspective-opened');
    setPhase('perspectives');
  };

  const advanceStory = () => {
    if (chosenLine) setKept((k) => [...k, chosenLine]);
    setChosenLine(null);
    setChosenAction(null);
    setFlipped(false);
    stage.value = 0;
    if (storyIdx + 1 < stories.length) setStoryIdx(storyIdx + 1);
    else setPhase('reflection');
  };

  const stepIdx: Phase[] = ['welcome', 'observation', 'perspectives', 'communication', 'action', 'reflection'];
  const subStep = phase === 'observation' ? 0 : phase === 'perspectives' ? 1 : phase === 'communication' ? 2 : 3;

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'welcome'
          ? 'Welcome'
          : phase === 'reflection'
            ? 'Reflection'
            : `Story ${storyIdx + 1} of ${stories.length}`
      }
      progress={phase === 'welcome' ? 0 : phase === 'reflection' ? 1 : (storyIdx + subStep / 4 + 0.5) / stories.length}
      onSkip={
        phase !== 'welcome' && phase !== 'reflection'
          ? () => {
              onEvent('skip');
              track('skip');
              advanceStory();
            }
          : undefined
      }
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.stageBanner}>
            <View style={styles.figA} />
            <View style={styles.stageLink} />
            <View style={styles.figB} />
          </View>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button
            title="Open the first story"
            onPress={() => setPhase('observation')}
            color={meta.accent}
            style={styles.cta}
          />
        </StaggerInView>
      ) : null}

      {phase !== 'welcome' && phase !== 'reflection' ? (
        <Animated.View key={`stage-${storyIdx}-${phase}`} style={[styles.stage, stageStyle]}>
          {phase === 'observation' ? (
            <StaggerInView>
              <GameEyebrow accent={meta.accent}>{`Story ${storyIdx + 1} — your side`}</GameEyebrow>
              <View style={styles.observationCard}>
                <Ionicons name="eye-outline" size={18} color={colors.inkMuted} accessible={false} />
                <Text style={styles.observationText}>{story.observation}</Text>
              </View>
              <GameQuestion>{story.prompt}</GameQuestion>
              <InfoBanner>You cannot know exactly what someone else is thinking.</InfoBanner>
              <Button title="See another perspective" onPress={flip} color={meta.accent} style={styles.cta} />
              <SkipTextButton
                label="Skip this story"
                onPress={() => {
                  onEvent('skip');
                  track('skip');
                  advanceStory();
                }}
              />
            </StaggerInView>
          ) : null}

          {phase === 'perspectives' ? (
            <StaggerInView>
              <GameEyebrow accent={meta.accent}>Their side — possibilities, not facts</GameEyebrow>
              <View style={[styles.observationCard, { borderColor: meta.accent }]}>
                <Ionicons name="git-branch-outline" size={18} color={meta.accent} accessible={false} />
                <Text style={styles.observationText}>Any of these could be true. None of them is confirmed.</Text>
              </View>
              {story.perspectives.map((p, i) => (
                <StaggerInView key={p} index={i + 1} y={8}>
                  <View style={styles.perspectiveRow}>
                    <View style={[styles.perspectiveDot, { backgroundColor: meta.accent }]} />
                    <Text style={styles.perspectiveText}>{p}</Text>
                  </View>
                </StaggerInView>
              ))}
              <GameQuestion>{story.communicationPrompt}</GameQuestion>
              <Button
                title="Choose your words"
                onPress={() => setPhase('communication')}
                color={meta.accent}
                style={styles.cta}
              />
            </StaggerInView>
          ) : null}

          {phase === 'communication' ? (
            <View>
              <StaggerInView>
                <GameQuestion>{story.communicationPrompt}</GameQuestion>
              </StaggerInView>
              {story.lines.map((l, i) => (
                <GameChoiceCard
                  key={l}
                  label={l}
                  index={i}
                  accent={meta.accent}
                  selected={chosenLine === l}
                  onPress={() => {
                    setChosenLine(l);
                    void Haptics.selectionAsync().catch(() => undefined);
                  }}
                />
              ))}
              <Button
                title={chosenLine ? 'Now — how to approach' : 'Pick a line (or skip)'}
                onPress={() => setPhase('action')}
                color={meta.accent}
                style={styles.cta}
              />
            </View>
          ) : null}

          {phase === 'action' ? (
            <View>
              <StaggerInView>
                <GameQuestion>How do you approach it?</GameQuestion>
                <InfoBanner>Boundaries and stepping away are healthy responses too.</InfoBanner>
              </StaggerInView>
              {chosenAction === null ? (
                story.actions.map((a, i) => (
                  <GameChoiceCard
                    key={a.label}
                    label={a.label}
                    index={i}
                    accent={meta.accent}
                    onPress={() => {
                      setChosenAction({ label: a.label, consequence: a.consequence });
                      onEvent('choice', a.archetype);
                      track('choice', a.archetype);
                    }}
                  />
                ))
              ) : (
                <PopInView>
                  <View style={styles.consequenceCard}>
                    <GameEyebrow accent={meta.accent}>{`You chose: ${chosenAction.label}`}</GameEyebrow>
                    <Text style={styles.consequenceText}>{chosenAction.consequence}</Text>
                    <Text style={styles.consequenceNote}>A plausible turn of events — never a guaranteed one.</Text>
                  </View>
                  <Button
                    title={storyIdx + 1 < stories.length ? 'Next story' : 'Finish'}
                    onPress={advanceStory}
                    color={meta.accent}
                    style={styles.cta}
                  />
                </PopInView>
              )}
            </View>
          ) : null}
        </Animated.View>
      ) : null}

      {phase === 'reflection' ? (
        <View>
          <StaggerInView>
            <GameEyebrow accent={meta.accent}>Words you explored</GameEyebrow>
            <View style={styles.recapCard}>
              {(kept.length > 0 ? kept : stories.flatMap((s) => s.lines.slice(0, 1))).map((l) => (
                <Text key={l} style={styles.recapLine}>{`“${l}”`}</Text>
              ))}
            </View>
          </StaggerInView>
          <ReflectionSheet
            completion={level.finish.completion}
            reflectionPrompt={level.finish.reflectionPrompt}
            tryIt={level.finish.tryIt}
            ctaLabel="Save a conversation starter"
            onNext={onNextLevel}
            onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
            accent={meta.accent}
          />
        </View>
      ) : null}
    </SharedGameShell>
  );
}

const styles = StyleSheet.create({
  stageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.lg,
    gap: spacing.md,
  },
  figA: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.sky },
  figB: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.dusk },
  stageLink: { width: 56, height: 2, backgroundColor: colors.hairline },
  stage: {},
  observationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  observationText: { ...type.body, color: colors.ink, flex: 1 },
  perspectiveRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: spacing.sm },
  perspectiveDot: { width: 8, height: 8, borderRadius: 4 },
  perspectiveText: { ...type.body, color: colors.ink, flex: 1 },
  consequenceCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTint,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  consequenceText: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  consequenceNote: { ...type.caption, color: colors.inkMuted, marginTop: spacing.sm },
  recapCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  recapLine: { ...type.body, color: colors.inkMuted, marginVertical: spacing.xs },
  cta: { marginTop: spacing.lg },
});
