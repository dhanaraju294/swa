// GAME 5 — ONE STEP AT A TIME (The Procrastination Trap)
// One simulated day: a task board with effort badges, three distraction
// pop-ups with non-moralised responses, the big-task splitter, and a
// priority round. The plan is allowed to change; worth is never measured.

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { SpringBar } from '../../design-system/motion/SpringBar';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import type { OneStepLevel } from '../engine/types';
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

const TASK_ACTIONS = ['Start now', 'Schedule later', 'Ask for help', 'Remove if not needed'] as const;
const DISTRACTION_RESPONSES = ['Check now', 'Mute temporarily', 'Schedule a break', 'Decide it is important'] as const;

type Phase = 'welcome' | 'board' | 'distractions' | 'breakdown' | 'priority' | 'reflection';

export function Game05OneStepAtATime({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: OneStepLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [assignments, setAssignments] = useState<Record<number, string>>({});
  const [distractIdx, setDistractIdx] = useState(0);
  const [energy, setEnergy] = useState(0.8);
  const [microPicked, setMicroPicked] = useState<string | null>(null);
  const [firstStep, setFirstStep] = useState<string | null>(null);
  const [postponed, setPostponed] = useState<string | null>(null);

  const allAssigned = level.taskBoard.every((_, i) => assignments[i] !== undefined);
  const rounds: Phase[] = ['board', 'distractions', 'breakdown', 'priority'];
  const stepNum = phase === 'welcome' ? 0 : phase === 'reflection' ? 4 : rounds.indexOf(phase) + 1;

  const assign = (taskIdx: number, action: string) => {
    setAssignments((a) => ({ ...a, [taskIdx]: action }));
    if (action === 'Remove if not needed') setEnergy((e) => Math.min(1, e + 0.05));
    onEvent('choice', `task:${action}`);
    track('choice', `task:${action}`);
  };

  const respondDistraction = (response: string) => {
    onEvent('choice', `distraction:${response}`);
    track('choice', `distraction:${response}`);
    const shift = response === 'Schedule a break' || response === 'Mute temporarily' ? 0.05 : 0;
    setEnergy((e) => Math.max(0.15, Math.min(1, e + shift)));
    if (distractIdx + 1 < level.distractions.length) setDistractIdx(distractIdx + 1);
    else setPhase('breakdown');
  };

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'welcome'
          ? 'Welcome'
          : phase === 'reflection'
            ? 'Reflection'
            : `Round ${rounds.indexOf(phase) + 1} of 4`
      }
      progress={stepNum / 4}
      onSkip={
        phase !== 'welcome' && phase !== 'reflection'
          ? () => {
              onEvent('skip');
              track('skip');
              const next: Phase =
                phase === 'board'
                  ? 'distractions'
                  : phase === 'distractions'
                    ? 'breakdown'
                    : phase === 'breakdown'
                      ? 'priority'
                      : 'reflection';
              setPhase(next);
            }
          : undefined
      }
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.hero}>
            <View style={styles.heroFace}>
              <Text style={styles.heroText}>{level.helper.slice(0, 1)}</Text>
            </View>
            <Text style={styles.heroName}>{level.helper}</Text>
          </View>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button title="Open the day" onPress={() => setPhase('board')} color={meta.accent} style={styles.cta} />
        </StaggerInView>
      ) : null}

      {phase === 'board' ? (
        <View>
          <StaggerInView>
            <GameQuestion>{`${level.helper} has ${level.taskBoard.length} things today. You do not need to finish everything — choose a useful first move for each.`}</GameQuestion>
            <View style={styles.energyRow}>
              <Ionicons name="battery-half-outline" size={16} color={colors.inkMuted} accessible={false} />
              <View style={styles.energyTrack}>
                <SpringBar progress={energy} color={colors.leaf} height={6} />
              </View>
            </View>
          </StaggerInView>
          {level.taskBoard.map((t, i) => (
            <StaggerInView key={t.label} index={i}>
              <View style={styles.taskCard}>
                <View style={styles.taskHead}>
                  <Text style={styles.taskLabel}>{t.label}</Text>
                  <View style={styles.badges}>
                    <Text style={[styles.badge, { color: t.effort === 3 ? colors.clay : colors.inkMuted }]}>
                      {'●'.repeat(t.effort)}
                    </Text>
                    <Text style={styles.badgeLabel}>effort</Text>
                    <Text style={[styles.badge, { color: t.importance === 3 ? colors.gold : colors.inkMuted }]}>
                      {'●'.repeat(t.importance)}
                    </Text>
                    <Text style={styles.badgeLabel}>matters</Text>
                  </View>
                </View>
                <View style={styles.taskActions}>
                  {TASK_ACTIONS.map((a) => (
                    <PressableScale
                      key={a}
                      onPress={() => assign(i, a)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: assignments[i] === a }}
                      style={[
                        styles.taskAction,
                        {
                          borderColor: assignments[i] === a ? meta.accent : colors.hairline,
                          backgroundColor: assignments[i] === a ? meta.accent : colors.surface,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.taskActionText, { color: assignments[i] === a ? colors.paper : colors.ink }]}
                      >
                        {a}
                      </Text>
                    </PressableScale>
                  ))}
                </View>
              </View>
            </StaggerInView>
          ))}
          <Button
            title={allAssigned ? 'Bring on the day' : 'Continue anyway'}
            onPress={() => setPhase('distractions')}
            color={meta.accent}
            style={styles.cta}
          />
        </View>
      ) : null}

      {phase === 'distractions' ? (
        <View key={`distraction-${distractIdx}`}>
          <PopInView>
            <View style={styles.distractionCard}>
              <Ionicons name="notifications-outline" size={20} color={colors.gold} accessible={false} />
              <Text style={styles.distractionText}>{level.distractions[distractIdx].label}</Text>
            </View>
            <GameQuestion>How does the day respond? There is no wrong move here.</GameQuestion>
            {level.distractions[distractIdx].responses.map((r, i) => (
              <GameChoiceRow key={r} label={r} index={i} accent={meta.accent} onPress={() => respondDistraction(r)} />
            ))}
            <View style={styles.energyRow}>
              <Ionicons name="battery-half-outline" size={16} color={colors.inkMuted} accessible={false} />
              <View style={styles.energyTrack}>
                <SpringBar progress={energy} color={colors.leaf} height={6} />
              </View>
            </View>
            <InfoBanner>This is a simulation, not a productivity test.</InfoBanner>
          </PopInView>
        </View>
      ) : null}

      {phase === 'breakdown' ? (
        <View>
          <StaggerInView>
            <GameEyebrow accent={meta.accent}>Break it down</GameEyebrow>
            <GameQuestion>{`Tap “${level.breakdown.bigTask}” and watch it split into five-minute pieces.`}</GameQuestion>
          </StaggerInView>
          {microPicked === null ? (
            <>
              {level.breakdown.microActions.map((m, i) => (
                <StaggerInView key={m} index={i}>
                  <PressableScale
                    onPress={() => {
                      setMicroPicked(m);
                      onEvent('choice', `micro:${m}`);
                      track('choice', 'micro-step');
                    }}
                    accessibilityRole="radio"
                    accessibilityLabel={m}
                    style={styles.microCard}
                  >
                    <View style={styles.microDot}>
                      <Text style={styles.microDotText}>{i + 1}</Text>
                    </View>
                    <Text style={styles.microText}>{m}</Text>
                    <Text style={styles.microTime}>~5 min</Text>
                  </PressableScale>
                </StaggerInView>
              ))}
            </>
          ) : (
            <PopInView>
              <View style={[styles.microCard, { borderColor: meta.accent }]}>
                <Ionicons name="checkmark-circle" size={18} color={meta.accent} accessible={false} />
                <Text style={styles.microText}>{microPicked}</Text>
              </View>
              <Button
                title="Set today’s priority"
                onPress={() => setPhase('priority')}
                color={meta.accent}
                style={styles.cta}
              />
            </PopInView>
          )}
          <SkipTextButton
            label="Skip the breakdown"
            onPress={() => {
              onEvent('skip');
              track('skip');
              setPhase('priority');
            }}
          />
        </View>
      ) : null}

      {phase === 'priority' ? (
        <View>
          <StaggerInView>
            <GameQuestion>Choose the one step to start now — and one thing to postpone or let go.</GameQuestion>
            <InfoBanner>A plan is allowed to change.</InfoBanner>
          </StaggerInView>
          {level.breakdown.microActions.map((m, i) => (
            <GameChoiceRow
              key={m}
              label={m}
              index={i}
              accent={meta.accent}
              selected={firstStep === m}
              onPress={() => {
                setFirstStep(m);
                onEvent('choice', 'priority:start');
                track('choice', 'priority:start');
              }}
            />
          ))}
          {level.taskBoard
            .filter((t) => assignments[level.taskBoard.indexOf(t)] !== 'Remove if not needed')
            .map((t, i) => (
              <GameChoiceRow
                key={t.label}
                label={t.label}
                index={i + 3}
                accent={colors.clay}
                selected={postponed === t.label}
                onPress={() => {
                  setPostponed(t.label);
                  onEvent('choice', 'priority:postpone');
                  track('choice', 'priority:postpone');
                }}
              />
            ))}
          <Button
            title={firstStep && postponed ? 'See the plan' : 'Pick a step and a postpone (optional)'}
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
          tryIt={firstStep ? `My first step: ${firstStep}` : level.finish.tryIt}
          ctaLabel="Save my first step"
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

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginVertical: spacing.lg },
  heroFace: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.leaf,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: { fontFamily: 'Fraunces_600SemiBold', fontSize: 28, lineHeight: 34, color: colors.paper },
  heroName: { ...type.caption, color: colors.inkMuted, marginTop: spacing.sm },
  energyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: spacing.md },
  energyTrack: { flex: 1 },
  taskCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  taskHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  taskLabel: { ...type.headline, flex: 1 },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  badge: { fontFamily: 'Nunito_400Regular', fontSize: 10, lineHeight: 14 },
  badgeLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 10,
    lineHeight: 14,
    color: colors.inkMuted,
    marginRight: 8,
    textTransform: 'uppercase',
  },
  taskActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  taskAction: {
    borderWidth: 1,
    borderRadius: radius.full,
    minHeight: 40,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  taskActionText: { fontFamily: 'Nunito_600SemiBold', fontSize: 12, lineHeight: 16 },
  distractionCard: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTint,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  distractionText: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  microCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  microDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.paperSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  microDotText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  microText: { ...type.headline, flex: 1 },
  microTime: { ...type.caption, color: colors.inkMuted, fontVariant: ['tabular-nums'] },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: radius.md,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  choiceRowText: { ...type.headline, flex: 1 },
  cta: { marginTop: spacing.lg },
});
