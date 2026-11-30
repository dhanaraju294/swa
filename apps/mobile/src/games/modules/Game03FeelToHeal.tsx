// GAME 3 — FEEL TO HEAL (Emotion Detective)
// Three cases, four steps each: the situation, naming feelings (or "not
// sure"), the magnifying-glass clue board that separates facts from
// guesses, and a response strategy.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import type { DetectiveCase, FeelToHealLevel } from '../engine/types';
import { ReflectionSheet } from '../ui/ReflectionSheet';
import { SharedGameShell, useGameTelemetry, type GameEventFn } from '../ui/SharedGameShell';
import {
  ChipOption,
  GameBody,
  GameChoiceCard,
  GameEyebrow,
  GameQuestion,
  GameTitle,
  InfoBanner,
  SkipTextButton,
  type GameMeta,
} from '../ui/shared';

const NOT_SURE = 'I’m not sure what I feel yet';
const NONE = 'None of these';

type CaseStep = 'situation' | 'feelings' | 'clues' | 'strategy';

export function Game03FeelToHeal({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: FeelToHealLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const [caseIdx, setCaseIdx] = useState(0);
  const [step, setStep] = useState<CaseStep>('situation');
  const [feelings, setFeelings] = useState<string[]>([]);
  const [cluesRevealed, setCluesRevealed] = useState(false);
  const [strategy, setStrategy] = useState<string | null>(null);
  const [phase, setPhase] = useState<'welcome' | 'cases' | 'reflection'>('welcome');

  const c: DetectiveCase = level.cases[caseIdx];
  const totalSteps = level.cases.length * 4;
  const doneSteps =
    phase === 'welcome'
      ? 0
      : phase === 'reflection'
        ? totalSteps
        : caseIdx * 4 + ['situation', 'feelings', 'clues', 'strategy'].indexOf(step);

  const toggleFeeling = (label: string) => {
    const isSpecial = label === NOT_SURE || label === NONE;
    void Haptics.selectionAsync().catch(() => undefined);
    if (isSpecial) {
      setFeelings([label]);
      return;
    }
    setFeelings((prev) => {
      if (prev.includes(label)) return prev.filter((f) => f !== label);
      if (prev.includes(NOT_SURE) || prev.includes(NONE)) return [label];
      if (prev.length >= 2) return prev;
      return [...prev, label];
    });
  };

  const nextCase = () => {
    setFeelings([]);
    setCluesRevealed(false);
    setStrategy(null);
    if (caseIdx + 1 < level.cases.length) {
      setCaseIdx(caseIdx + 1);
      setStep('situation');
    } else {
      setPhase('reflection');
    }
  };

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'cases'
          ? `Case ${caseIdx + 1} of ${level.cases.length} · ${c.caseName}`
          : phase === 'reflection'
            ? 'Reflection'
            : 'Welcome'
      }
      progress={doneSteps / totalSteps}
      onSkip={phase === 'cases' ? nextCase : undefined}
      skipLabel="Skip this case"
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.lensWrap}>
            <View style={styles.lens}>
              <Ionicons name="search" size={30} color={colors.paper} accessible={false} />
            </View>
          </View>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button
            title="Open the first case"
            onPress={() => setPhase('cases')}
            color={meta.accent}
            style={styles.cta}
          />
        </StaggerInView>
      ) : null}

      {phase === 'cases' ? (
        <View key={`case-${caseIdx}-${step}`}>
          {step === 'situation' ? (
            <StaggerInView>
              <View style={styles.caseCard}>
                <GameEyebrow accent={meta.accent}>{`Case ${caseIdx + 1} — ${c.caseName}`}</GameEyebrow>
                <Text style={styles.caseText}>{c.situation}</Text>
              </View>
              <Button title="Investigate" onPress={() => setStep('feelings')} color={meta.accent} style={styles.cta} />
            </StaggerInView>
          ) : null}

          {step === 'feelings' ? (
            <View>
              <StaggerInView>
                <GameQuestion>
                  A situation can bring up more than one feeling. Pick the words that fit best for you — or choose “not
                  sure.”
                </GameQuestion>
              </StaggerInView>
              <View style={styles.chipsWrap}>
                {c.emotionChips.map((e, i) => (
                  <ChipOption
                    key={e}
                    label={e}
                    index={i}
                    accent={meta.accent}
                    selected={feelings.includes(e)}
                    onPress={() => toggleFeeling(e)}
                  />
                ))}
              </View>
              <View style={styles.chipsWrap}>
                <ChipOption
                  label={NOT_SURE}
                  index={c.emotionChips.length}
                  accent={meta.accent}
                  selected={feelings.includes(NOT_SURE)}
                  onPress={() => toggleFeeling(NOT_SURE)}
                />
                <ChipOption
                  label={NONE}
                  index={c.emotionChips.length + 1}
                  accent={meta.accent}
                  selected={feelings.includes(NONE)}
                  onPress={() => toggleFeeling(NONE)}
                />
              </View>
              <Button
                title={feelings.length > 0 ? 'Continue' : 'You can also continue without naming'}
                onPress={() => {
                  if (feelings.length > 0) {
                    onEvent('choice', feelings.join('+').slice(0, 40));
                    track('choice', `${feelings.length} feeling(s)`);
                  }
                  setStep('clues');
                }}
                color={meta.accent}
                style={styles.cta}
              />
              <SkipTextButton
                label="Skip this case"
                onPress={() => {
                  onEvent('skip');
                  track('skip');
                  nextCase();
                }}
              />
            </View>
          ) : null}

          {step === 'clues' ? (
            <View>
              <StaggerInView>
                <GameQuestion>What do you know for sure, and what are you guessing?</GameQuestion>
                <View style={styles.clueBoard}>
                  <Text style={styles.clueHeading}>Facts</Text>
                  {c.clueFacts.map((f) => (
                    <View key={f} style={styles.clueRow}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={colors.leafInk} accessible={false} />
                      <Text style={styles.clueText}>{f}</Text>
                    </View>
                  ))}
                </View>
              </StaggerInView>
              {!cluesRevealed ? (
                <PressableScale
                  onPress={() => {
                    void Haptics.selectionAsync().catch(() => undefined);
                    setCluesRevealed(true);
                    track('choice', 'clues-revealed');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Reveal possible explanations"
                  style={styles.lensReveal}
                >
                  <Ionicons name="search" size={18} color={meta.accent} accessible={false} />
                  <Text style={[styles.lensRevealText, { color: meta.accent }]}>
                    Hold the magnifying glass over the guesses
                  </Text>
                </PressableScale>
              ) : (
                <PopInView>
                  <View style={[styles.clueBoard, styles.clueGuesses]}>
                    <Text style={styles.clueHeading}>Possible explanations — guesses, not facts</Text>
                    {c.clueGuesses.map((g, i) => (
                      <StaggerInView key={g} index={i} y={6}>
                        <View style={styles.clueRow}>
                          <Ionicons name="help-circle-outline" size={16} color={colors.dusk} accessible={false} />
                          <Text style={styles.clueText}>{g}</Text>
                        </View>
                      </StaggerInView>
                    ))}
                    <View style={styles.missingRow}>
                      <Ionicons name="ellipse-outline" size={14} color={colors.inkMuted} accessible={false} />
                      <Text style={[styles.clueText, styles.missingText]}>Still missing: {c.missingInfo}</Text>
                    </View>
                  </View>
                  <Button
                    title="Choose a response"
                    onPress={() => setStep('strategy')}
                    color={meta.accent}
                    style={styles.cta}
                  />
                </PopInView>
              )}
            </View>
          ) : null}

          {step === 'strategy' ? (
            <View>
              <StaggerInView>
                <GameQuestion>What might help in this moment?</GameQuestion>
              </StaggerInView>
              {strategy === null ? (
                c.strategies.map((s, i) => (
                  <GameChoiceCard
                    key={s}
                    label={s}
                    index={i}
                    accent={meta.accent}
                    onPress={() => {
                      setStrategy(s);
                      onEvent('choice', `strategy:${s}`);
                      track('choice', `strategy:${s}`);
                    }}
                  />
                ))
              ) : (
                <PopInView>
                  <View style={styles.strategyCard}>
                    <Ionicons name="sparkles-outline" size={18} color={meta.accent} accessible={false} />
                    <Text style={styles.strategyText}>{strategy}</Text>
                  </View>
                  <Button
                    title={caseIdx + 1 < level.cases.length ? 'Next case' : 'Close the case file'}
                    onPress={nextCase}
                    color={meta.accent}
                    style={styles.cta}
                  />
                </PopInView>
              )}
              <InfoBanner>
                People can feel different things in the same situation. There is no correct answer here.
              </InfoBanner>
            </View>
          ) : null}
        </View>
      ) : null}

      {phase === 'reflection' ? (
        <ReflectionSheet
          completion={level.finish.completion}
          reflectionPrompt={level.finish.reflectionPrompt}
          tryIt={level.finish.tryIt}
          ctaLabel="Save the pause-and-name reminder"
          onNext={onNextLevel}
          onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
          accent={meta.accent}
        />
      ) : null}
    </SharedGameShell>
  );
}

const styles = StyleSheet.create({
  lensWrap: { alignItems: 'center', marginVertical: spacing.lg },
  lens: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.sky,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: colors.surfaceTint,
  },
  caseCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  caseText: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  clueBoard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  clueGuesses: { backgroundColor: colors.surfaceTint },
  clueHeading: {
    ...type.caption,
    color: colors.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  clueRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginVertical: spacing.xs },
  clueText: { ...type.body, color: colors.ink, flex: 1 },
  missingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  missingText: { color: colors.inkMuted },
  lensReveal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.hairline,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  lensRevealText: { fontFamily: 'Nunito_700Bold', fontSize: 13, lineHeight: 18 },
  strategyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTint,
    padding: spacing.lg,
  },
  strategyText: { ...type.headline, flex: 1 },
  cta: { marginTop: spacing.lg },
});
