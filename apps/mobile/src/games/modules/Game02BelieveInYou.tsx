// GAME 2 — BELIEVE IN YOU (What If I Tried?)
// A branching path with three gates. Pausing is never wrong: pausing opens
// the Small-Step Builder, and the traveller can walk any gate again.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import { createRng, seedFrom } from '../engine/prng';
import type { BelieveInYouLevel, GateArchetype } from '../engine/types';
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

const ARCHETYPE_ICON: Record<GateArchetype, keyof typeof Ionicons.glyphMap> = {
  act: 'arrow-forward-circle-outline',
  prepare: 'construct-outline',
  pause: 'hourglass-outline',
};
const ARCHETYPE_LABEL: Record<GateArchetype, string> = {
  act: 'Take a step now',
  prepare: 'Prepare or practise first',
  pause: 'Pause for now',
};

export function Game02BelieveInYou({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: BelieveInYouLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const [gateIdx, setGateIdx] = useState(0);
  const [picked, setPicked] = useState<{
    gate: number;
    archetype: GateArchetype;
    label: string;
    consequence: string;
  } | null>(null);
  const [smallStep, setSmallStep] = useState<string | null>(null);
  const [phase, setPhase] = useState<'welcome' | 'gates' | 'smallstep' | 'reflection'>('welcome');
  const [history, setHistory] = useState<{ gateName: string; label: string; archetype: GateArchetype }[]>([]);

  const gate = level.gates[gateIdx];
  // Option order permutes per level — never the same layout twice.
  const orderedOptions = useMemo(
    () => createRng(seedFrom(level.gameId, levelNumber, gateIdx)).shuffled(gate?.options ?? []),
    [level.gameId, levelNumber, gateIdx, gate?.options],
  );
  void smallStep;

  const choose = (o: { label: string; archetype: GateArchetype; consequence: string }) => {
    setPicked({ gate: gateIdx, archetype: o.archetype, label: o.label, consequence: o.consequence });
    setHistory((h) => [...h, { gateName: gate.gateName, label: o.label, archetype: o.archetype }]);
    onEvent('choice', o.archetype);
    track('choice', o.archetype);
  };

  const nextGate = () => {
    const wasPause = picked?.archetype === 'pause';
    setPicked(null);
    if (wasPause) {
      setPhase('smallstep');
      return;
    }
    if (gateIdx + 1 < level.gates.length) setGateIdx(gateIdx + 1);
    else setPhase('reflection');
  };

  const skipGate = () => {
    onEvent('skip');
    track('skip');
    setPicked(null);
    if (gateIdx + 1 < level.gates.length) setGateIdx(gateIdx + 1);
    else setPhase('reflection');
  };

  const stepNum =
    phase === 'welcome'
      ? 0
      : phase === 'gates'
        ? gateIdx + 1
        : phase === 'smallstep'
          ? level.gates.length
          : level.gates.length + 1;

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'gates'
          ? `Gate ${gateIdx + 1} of ${level.gates.length}`
          : phase === 'smallstep'
            ? 'Small-step builder'
            : phase === 'reflection'
              ? 'Reflection'
              : 'Welcome'
      }
      progress={stepNum / (level.gates.length + 1)}
      onSkip={phase === 'gates' ? skipGate : undefined}
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <View style={styles.mapPreview}>
            {level.gates.map((g, i) => (
              <View key={g.gateName} style={styles.mapRow}>
                <View style={styles.mapNode}>
                  <Ionicons
                    name={i === 0 ? 'walk-outline' : 'ellipse'}
                    size={i === 0 ? 20 : 10}
                    color={meta.accent}
                    accessible={false}
                  />
                </View>
                {i < level.gates.length - 1 ? (
                  <View style={[styles.mapLink, { backgroundColor: colors.hairline }]} />
                ) : null}
              </View>
            ))}
          </View>
          <Button title={level.welcome.cta} onPress={() => setPhase('gates')} color={meta.accent} style={styles.cta} />
        </StaggerInView>
      ) : null}

      {phase === 'gates' ? (
        <View key={`gate-${gateIdx}`}>
          <StaggerInView>
            <View style={styles.gateCard}>
              <GameEyebrow accent={meta.accent}>{`Gate ${gateIdx + 1} — ${gate.gateName}`}</GameEyebrow>
              <Text style={styles.gateSituation}>{gate.situation}</Text>
            </View>
            <GameQuestion>{gate.prompt}</GameQuestion>
            <InfoBanner>Choose what you might do. You can also choose “not ready yet.”</InfoBanner>
          </StaggerInView>
          {picked === null ? (
            <>
              {orderedOptions.map((o, i) => (
                <GameChoiceCard
                  key={o.label}
                  label={o.label}
                  index={i + 1}
                  accent={meta.accent}
                  onPress={() => choose(o)}
                />
              ))}
              <SkipTextButton label="Pass on this gate" onPress={skipGate} />
            </>
          ) : (
            <PopInView>
              <View style={styles.consequenceCard}>
                <View style={styles.consequenceHead}>
                  <Ionicons name={ARCHETYPE_ICON[picked.archetype]} size={18} color={meta.accent} accessible={false} />
                  <Text style={[styles.consequenceTag, { color: meta.accent }]}>
                    {ARCHETYPE_LABEL[picked.archetype]}
                  </Text>
                </View>
                <Text style={styles.consequenceBody}>{picked.consequence}</Text>
              </View>
              {picked.archetype === 'pause' ? (
                <Button title="Build a smaller step" onPress={nextGate} color={meta.accent} style={styles.cta} />
              ) : (
                <Button
                  title={gateIdx + 1 < level.gates.length ? 'Next gate' : 'See the path walked'}
                  onPress={nextGate}
                  color={meta.accent}
                  style={styles.cta}
                />
              )}
            </PopInView>
          )}
        </View>
      ) : null}

      {phase === 'smallstep' ? (
        <View>
          <StaggerInView>
            <GameEyebrow accent={meta.accent}>Small-step builder</GameEyebrow>
            <GameTitle>What is one easier version of this action?</GameTitle>
            <GameBody>A small attempt counts. You decide what feels manageable.</GameBody>
          </StaggerInView>
          {(gate?.smallSteps ?? []).map((s, i) => (
            <GameChoiceCard
              key={s}
              label={s}
              index={i + 1}
              accent={meta.accent}
              onPress={() => {
                void Haptics.selectionAsync().catch(() => undefined);
                setSmallStep(s);
                track('rewrite', 'small-step');
                if (gateIdx + 1 < level.gates.length) {
                  setGateIdx(gateIdx + 1);
                  setPhase('gates');
                } else {
                  setPhase('reflection');
                }
              }}
            />
          ))}
          <SkipTextButton
            label="Not now"
            onPress={() => {
              track('skip');
              if (gateIdx + 1 < level.gates.length) {
                setGateIdx(gateIdx + 1);
                setPhase('gates');
              } else {
                setPhase('reflection');
              }
            }}
          />
        </View>
      ) : null}

      {phase === 'reflection' ? (
        <View>
          <StaggerInView>
            <GameEyebrow accent={meta.accent}>The path you explored</GameEyebrow>
            <View style={styles.recapCard}>
              {history.length === 0 ? (
                <Text style={styles.recapEmpty}>You moved through the gates in your own way.</Text>
              ) : (
                history.map((h, i) => (
                  <View key={`${h.gateName}-${i}`} style={styles.recapRow}>
                    <Ionicons name={ARCHETYPE_ICON[h.archetype]} size={16} color={meta.accent} accessible={false} />
                    <Text style={styles.recapText}>
                      <Text style={styles.recapGate}>{h.gateName}</Text>
                      {` — ${h.label}`}
                    </Text>
                  </View>
                ))
              )}
            </View>
            <InfoBanner>This is the map of your exploration — never a confidence score.</InfoBanner>
          </StaggerInView>
          <ReflectionSheet
            completion={level.finish.completion}
            reflectionPrompt={level.finish.reflectionPrompt}
            tryIt={level.finish.tryIt}
            ctaLabel="Save one small step"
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
  mapPreview: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.lg },
  mapRow: { flexDirection: 'row', alignItems: 'center' },
  mapNode: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapLink: { width: 32, height: 2 },
  gateCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  gateSituation: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  consequenceCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTint,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  consequenceHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  consequenceTag: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    lineHeight: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  consequenceBody: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  recapCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  recapRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: spacing.xs },
  recapText: { ...type.body, flex: 1 },
  recapGate: { fontFamily: 'Nunito_700Bold' },
  recapEmpty: { ...type.body, color: colors.inkMuted },
  cta: { marginTop: spacing.lg },
});
