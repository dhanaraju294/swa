// GAME 4 — GROW THROUGH LIFE (The Second Chance)
// A three-chapter storybook with a rewindable timeline: tap any chapter node
// to branch back and explore a different approach. Strategies are recapped,
// never scored.

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import type { GrowThroughLifeLevel } from '../engine/types';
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

type Phase = 'welcome' | 'ch1' | 'ch2' | 'ch3' | 'recap';

export function Game04GrowThroughLife({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: GrowThroughLifeLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [c1, setC1] = useState<string | null>(null);
  const [c2, setC2] = useState<string | null>(null);
  const [c3, setC3] = useState<string | null>(null);

  const rewindTo = (target: Phase) => {
    onEvent('replay');
    track('replay', target);
    if (target === 'ch1') {
      setC1(null);
      setC2(null);
      setC3(null);
    } else if (target === 'ch2') {
      setC2(null);
      setC3(null);
    } else {
      setC3(null);
    }
    setPhase(target);
  };

  const pick1 = (label: string, outcome: string) => {
    setC1(`${label} — ${outcome}`);
    onEvent('choice', label);
    track('choice', label.slice(0, 30));
  };

  const chapter = (() => {
    switch (phase) {
      case 'ch1':
        return level.chapter1;
      case 'ch2':
        return level.chapter2;
      case 'ch3':
        return level.chapter3;
      default:
        return null;
    }
  })();

  const stepNum =
    phase === 'welcome'
      ? 0
      : phase === 'recap'
        ? 3
        : ['ch1', 'ch2', 'ch3'].indexOf(phase) + (phase === 'ch1' && c1 ? 0.5 : 0);

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'welcome'
          ? 'Welcome'
          : phase === 'recap'
            ? 'Recap & replay'
            : `Chapter ${['ch1', 'ch2', 'ch3'].indexOf(phase) + 1} of 3`
      }
      progress={(phase === 'recap' ? 3 : Math.max(0, stepNum)) / 3}
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <View style={styles.hero}>
            <View style={styles.heroFace}>
              <Text style={styles.heroText}>{level.protagonist.name.slice(0, 1)}</Text>
            </View>
            <Text style={styles.heroName}>{level.protagonist.name}</Text>
          </View>
          <Button title="Open the story" onPress={() => setPhase('ch1')} color={meta.accent} style={styles.cta} />
        </StaggerInView>
      ) : null}

      {chapter ? (
        <View key={phase}>
          <StaggerInView>
            <Timeline accent={meta.accent} c1={c1} c2={c2} c3={c3} onRewind={rewindTo} />
            {phase !== 'ch1' ? null : <Text style={styles.scene}>{level.chapter1.scene}</Text>}
            {phase === 'ch2' ? <Text style={styles.scene}>{level.chapter2.moment}</Text> : null}
            {phase === 'ch3' ? (
              <GameQuestion>{level.chapter3.prompt}</GameQuestion>
            ) : (
              <GameQuestion>{phase === 'ch1' ? 'What happens next?' : 'What could they do next?'}</GameQuestion>
            )}
          </StaggerInView>
          {phase === 'ch1' && c1 === null
            ? level.chapter1.choices.map((o, i) => (
                <GameChoiceCard
                  key={o.label}
                  label={o.label}
                  index={i}
                  accent={meta.accent}
                  onPress={() => pick1(o.label, o.outcome)}
                />
              ))
            : null}
          {phase === 'ch1' && c1 !== null ? (
            <PopInView>
              <Text style={styles.outcome}>{c1.split(' — ')[1]}</Text>
              <Button title="Continue" onPress={() => setPhase('ch2')} color={meta.accent} style={styles.cta} />
            </PopInView>
          ) : null}
          {phase === 'ch2' && c2 === null
            ? level.chapter2.choices.map((o, i) => (
                <GameChoiceCard
                  key={o.label}
                  label={o.label}
                  index={i}
                  accent={meta.accent}
                  onPress={() => {
                    setC2(`${o.label} — ${o.outcome}`);
                    onEvent('choice', o.label);
                    track('choice', o.label.slice(0, 30));
                  }}
                />
              ))
            : null}
          {phase === 'ch2' && c2 !== null ? (
            <PopInView>
              <Text style={styles.outcome}>{c2.split(' — ')[1]}</Text>
              <Button title="Continue" onPress={() => setPhase('ch3')} color={meta.accent} style={styles.cta} />
            </PopInView>
          ) : null}
          {phase === 'ch3' && c3 === null
            ? level.chapter3.choices.map((o, i) => (
                <GameChoiceCard
                  key={o.label}
                  label={o.label}
                  index={i}
                  accent={meta.accent}
                  onPress={() => {
                    setC3(`${o.label} — ${o.outcome}`);
                    onEvent('choice', o.label);
                    track('choice', o.label.slice(0, 30));
                  }}
                />
              ))
            : null}
          {phase === 'ch3' && c3 !== null ? (
            <PopInView>
              <Text style={styles.outcome}>{c3.split(' — ')[1]}</Text>
              <Button
                title="See the story so far"
                onPress={() => setPhase('recap')}
                color={meta.accent}
                style={styles.cta}
              />
            </PopInView>
          ) : null}
          <SkipTextButton
            label="Skip ahead"
            onPress={() => {
              onEvent('skip');
              track('skip');
              if (phase === 'ch1') rewindTo('ch2');
              else if (phase === 'ch2') rewindTo('ch3');
              else setPhase('recap');
            }}
          />
        </View>
      ) : null}

      {phase === 'recap' ? (
        <View>
          <StaggerInView>
            <GameEyebrow accent={meta.accent}>Strategies explored</GameEyebrow>
            <View style={styles.recapCard}>
              {[
                ['Chapter 1', c1],
                ['Chapter 2', c2],
                ['Chapter 3', c3],
              ].map(([ch, val]) => (
                <View key={ch} style={styles.recapRow}>
                  <Text style={styles.recapCh}>{ch}</Text>
                  <Text style={styles.recapText}>{val ? String(val).split(' — ')[0] : 'explored freely'}</Text>
                </View>
              ))}
            </View>
            <InfoBanner>A recap of paths taken — never a resilience score.</InfoBanner>
            <GameQuestion>{level.replayPrompt}</GameQuestion>
            <View style={styles.rewindRow}>
              {(['ch1', 'ch2', 'ch3'] as Phase[]).map((p, i) => (
                <PressableScale
                  key={p}
                  onPress={() => rewindTo(p)}
                  accessibilityRole="button"
                  accessibilityLabel={`Rewind to chapter ${i + 1}`}
                  style={styles.rewindBtn}
                >
                  <Ionicons name="play-back-outline" size={14} color={meta.accent} accessible={false} />
                  <Text style={[styles.rewindText, { color: meta.accent }]}>{`Ch ${i + 1}`}</Text>
                </PressableScale>
              ))}
            </View>
          </StaggerInView>
          <ReflectionSheet
            completion={level.finish.completion}
            reflectionPrompt={level.finish.reflectionPrompt}
            tryIt={level.finish.tryIt}
            ctaLabel="Save one next-step idea"
            onNext={onNextLevel}
            onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
            accent={meta.accent}
          />
        </View>
      ) : null}
    </SharedGameShell>
  );
}

function Timeline({
  accent,
  c1,
  c2,
  c3,
  onRewind,
}: {
  accent: string;
  c1: string | null;
  c2: string | null;
  c3: string | null;
  onRewind: (p: 'ch1' | 'ch2' | 'ch3') => void;
}) {
  const nodes: { label: string; done: boolean; p: 'ch1' | 'ch2' | 'ch3' }[] = [
    { label: '1', done: c1 !== null, p: 'ch1' },
    { label: '2', done: c2 !== null, p: 'ch2' },
    { label: '3', done: c3 !== null, p: 'ch3' },
  ];
  return (
    <View style={styles.timelineRow}>
      {nodes.map((n, i) => (
        <View key={n.p} style={styles.timelineItem}>
          <PressableScale
            onPress={() => (i === 0 || nodes[i - 1].done ? onRewind(n.p) : undefined)}
            accessibilityRole="button"
            accessibilityLabel={`Chapter ${n.label}`}
            style={[
              styles.timelineNode,
              { backgroundColor: n.done ? accent : colors.surface, borderColor: n.done ? accent : colors.hairline },
            ]}
          >
            <Text style={[styles.timelineText, { color: n.done ? colors.paper : colors.inkMuted }]}>{n.label}</Text>
          </PressableScale>
          {i < nodes.length - 1 ? (
            <View style={[styles.timelineLink, { backgroundColor: nodes[i].done ? accent : colors.hairline }]} />
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginVertical: spacing.lg },
  heroFace: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.dusk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: { fontFamily: 'Fraunces_600SemiBold', fontSize: 28, lineHeight: 34, color: colors.paper },
  heroName: { ...type.caption, color: colors.inkMuted, marginTop: spacing.sm },
  scene: {
    ...type.body,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  outcome: {
    ...type.body,
    color: colors.ink,
    borderLeftWidth: 3,
    borderLeftColor: colors.hairline,
    paddingLeft: spacing.md,
    marginTop: spacing.md,
  },
  timelineRow: { flexDirection: 'row', justifyContent: 'center', marginVertical: spacing.md },
  timelineItem: { flexDirection: 'row', alignItems: 'center' },
  timelineNode: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineText: { fontFamily: 'Nunito_700Bold', fontSize: 13, lineHeight: 17, fontVariant: ['tabular-nums'] },
  timelineLink: { width: 36, height: 2 },
  recapCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  recapRow: { flexDirection: 'row', marginVertical: spacing.xs, gap: spacing.md },
  recapCh: { fontFamily: 'Nunito_700Bold', fontSize: 13, lineHeight: 19, width: 76, color: colors.inkMuted },
  recapText: { ...type.body, flex: 1 },
  rewindRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  rewindBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.full,
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  rewindText: { fontFamily: 'Nunito_700Bold', fontSize: 12, lineHeight: 16 },
  cta: { marginTop: spacing.lg },
});
