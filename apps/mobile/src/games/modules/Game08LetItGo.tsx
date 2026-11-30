// GAME 8 — LET IT GO (The Control Circle)
// Two magnetic rings and a nuance bridge. Cards land by tap (accessible) or
// drag; letting go of an uncontrollable card plays a gentle ripple. A nuance
// round lets any card move to “It depends,” because real life is not binary.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { useReducedMotion } from '../../design-system/motion/useReducedMotion';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import { createRng, seedFrom } from '../engine/prng';
import type { ControlCard, ControlZone, LetItGoLevel } from '../engine/types';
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

const ZONES: { id: ControlZone; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'influence', label: 'I can influence this', icon: 'radio-button-on-outline' },
  { id: 'outside', label: 'I cannot fully control this', icon: 'radio-button-off-outline' },
  { id: 'nuance', label: 'It depends / Partly', icon: 'contrast-outline' },
];

type Phase = 'welcome' | 'tutorial' | 'sorting' | 'nuance' | 'action' | 'reflection';

export function Game08LetItGo({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: LetItGoLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [placed, setPlaced] = useState<Record<number, ControlZone>>({});
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [actionCard, setActionCard] = useState<string | null>(null);
  const [actionPicked, setActionPicked] = useState<string | null>(null);

  const cards: ControlCard[] = useMemo(
    () => createRng(seedFrom(level.gameId, levelNumber, 'cards')).shuffled(level.cards),
    [level.gameId, levelNumber, level.cards],
  );

  const zoneRefs = useRef<Record<string, { y: number; height: number }>>({});
  const dragY = useSharedValue(0);
  const dragX = useSharedValue(0);
  const dragIndex = useSharedValue(-1);
  const ripple = useSharedValue(0);
  const startY = useSharedValue(0);

  const fireRipple = () => {
    if (reduced) return;
    ripple.value = withSequence(withTiming(1, { duration: 260 }), withTiming(0, { duration: 300 }));
  };
  const rippleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.06 * ripple.value }],
    opacity: 1 - 0.25 * ripple.value,
  }));

  const place = (cardIdx: number, zone: ControlZone) => {
    setPlaced((p) => ({ ...p, [cardIdx]: zone }));
    if (zone === 'outside') fireRipple();
    onEvent('choice', `zone:${zone}`);
    track('choice', `zone:${zone}`);
    void Haptics.selectionAsync().catch(() => undefined);
  };

  const allPlaced = cards.every((_, i) => placed[i] !== undefined);
  const influenceCards = cards.map((c, i) => ({ c, i })).filter(({ i }) => placed[i] === 'influence');
  const nuanceCards = cards.map((c, i) => ({ c, i })).filter(({ i }) => placed[i] === 'nuance');

  const resolveDrop = (cardIdx: number, endY: number) => {
    let best: ControlZone | null = null;
    let bestDist = Infinity;
    for (const z of ZONES) {
      const frame = zoneRefs.current[z.id];
      if (!frame) continue;
      const dist = Math.abs(endY - (frame.y + frame.height / 2));
      if (dist < bestDist) {
        bestDist = dist;
        best = z.id;
      }
    }
    if (best && cardIdx >= 0) place(cardIdx, best);
    setActiveCard(null);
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
        })
        .onUpdate((e) => {
          dragY.value = e.translationY;
          dragX.value = e.translationX;
        })
        .onEnd((e) => {
          const endY = startY.value + e.translationY;
          const idx = dragIndex.value;
          runOnJS(resolveDrop)(idx, endY);
        }),

    [],
  );

  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value }, { translateX: dragX.value }],
  }));

  const stepMap: Phase[] = ['welcome', 'tutorial', 'sorting', 'nuance', 'action', 'reflection'];
  const stepNum = phase === 'sorting' ? 1 + Object.keys(placed).length / cards.length : stepMap.indexOf(phase);
  void stepNum;

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'welcome'
          ? 'Welcome'
          : phase === 'tutorial'
            ? 'How it works'
            : phase === 'sorting'
              ? `Sorting · ${Object.keys(placed).length} of ${cards.length}`
              : phase === 'nuance'
                ? 'Nuance round'
                : phase === 'action'
                  ? 'Action round'
                  : 'Reflection'
      }
      progress={
        phase === 'sorting'
          ? Math.min(1, 0.3 + (Object.keys(placed).length / cards.length) * 0.4)
          : stepMap.indexOf(phase) / 5
      }
      onSkip={
        phase === 'sorting' && allPlaced
          ? () => setPhase('nuance')
          : phase === 'nuance'
            ? () => setPhase('action')
            : undefined
      }
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.ringsRow}>
            <View style={[styles.ring, { borderColor: meta.accent }]}>
              <Ionicons name="radio-button-on-outline" size={22} color={meta.accent} accessible={false} />
            </View>
            <View style={[styles.ring, styles.ringOuter, { borderColor: colors.hairline }]}>
              <Ionicons name="radio-button-off-outline" size={22} color={colors.inkMuted} accessible={false} />
            </View>
          </View>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button
            title="See how it works"
            onPress={() => setPhase('tutorial')}
            color={meta.accent}
            style={styles.cta}
          />
        </StaggerInView>
      ) : null}

      {phase === 'tutorial' ? (
        <StaggerInView>
          <GameQuestion>Two quick examples before the real ones.</GameQuestion>
          <View style={styles.tutorialRow}>
            <View style={[styles.tutorialCard, { borderColor: meta.accent }]}>
              <Ionicons name="radio-button-on-outline" size={18} color={meta.accent} accessible={false} />
              <Text style={styles.tutorialText}>{level.tutorial.influence}</Text>
              <Text style={[styles.tutorialZone, { color: meta.accent }]}>Influence</Text>
            </View>
            <View style={[styles.tutorialCard, { borderColor: colors.hairline }]}>
              <Ionicons name="radio-button-off-outline" size={18} color={colors.inkMuted} accessible={false} />
              <Text style={styles.tutorialText}>{level.tutorial.outside}</Text>
              <Text style={[styles.tutorialZone, { color: colors.inkMuted }]}>Cannot fully control</Text>
            </View>
          </View>
          <Button title="Start sorting" onPress={() => setPhase('sorting')} color={meta.accent} style={styles.cta} />
        </StaggerInView>
      ) : null}

      {phase === 'sorting' ? (
        <GestureDetector gesture={pan}>
          <View>
            <StaggerInView>
              <GameQuestion>Place each card where it makes the most sense to you.</GameQuestion>
              <InfoBanner>
                Tap a card, then tap a circle — or drag it straight there. Some situations are partly within reach; you
                can revisit in the nuance round.
              </InfoBanner>
            </StaggerInView>
            <View style={styles.cardStack}>
              {cards.map((card, i) => {
                const zone = placed[i];
                const isDragging = activeCard === i;
                return (
                  <Animated.View
                    key={card.text}
                    style={isDragging ? [dragStyle, styles.dragLayer] : styles.staticLayer}
                  >
                    <PressableScale
                      onPressIn={() => {
                        dragIndex.value = i;
                      }}
                      onPress={() => {
                        setActiveCard(isDragging ? null : i);
                        if (!isDragging) dragIndex.value = -1;
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Card: ${card.text}. ${zone ? `Placed in ${zone}.` : 'Tap a circle below to place it.'}`}
                      style={[
                        styles.sortCard,
                        {
                          borderColor: zone ? meta.accent : colors.hairline,
                          backgroundColor: zone ? colors.surfaceTint : colors.surface,
                        },
                      ]}
                    >
                      <Text style={styles.sortCardText}>{card.text}</Text>
                      {zone ? (
                        <Text style={[styles.sortCardZone, { color: meta.accent }]}>
                          {ZONES.find((z) => z.id === zone)?.label}
                        </Text>
                      ) : null}
                    </PressableScale>
                  </Animated.View>
                );
              })}
            </View>
            {activeCard !== null ? (
              <StaggerInView>
                <Text style={styles.pickHint}>Where does this belong, for you?</Text>
                {ZONES.map((z) => (
                  <View
                    key={z.id}
                    onLayout={(e) =>
                      (zoneRefs.current[z.id] = { y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })
                    }
                  >
                    <PressableScale
                      onPress={() => place(activeCard, z.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Place in ${z.label}`}
                      style={styles.zoneBtn}
                    >
                      <Ionicons
                        name={z.icon}
                        size={16}
                        color={z.id === 'influence' ? meta.accent : z.id === 'nuance' ? colors.sky : colors.inkMuted}
                        accessible={false}
                      />
                      <Text
                        style={[
                          styles.zoneText,
                          {
                            color:
                              z.id === 'influence' ? meta.accent : z.id === 'nuance' ? colors.sky : colors.inkMuted,
                          },
                        ]}
                      >
                        {z.label}
                      </Text>
                    </PressableScale>
                  </View>
                ))}
                <SkipTextButton label="Put it back" onPress={() => setActiveCard(null)} />
              </StaggerInView>
            ) : allPlaced ? (
              <PopInView>
                <Animated.View style={rippleStyle}>
                  <Button
                    title="Reconsider one — nuance round"
                    onPress={() => setPhase('nuance')}
                    color={meta.accent}
                    style={styles.cta}
                  />
                </Animated.View>
              </PopInView>
            ) : null}
          </View>
        </GestureDetector>
      ) : null}

      {phase === 'nuance' ? (
        <View>
          <StaggerInView>
            <GameQuestion>{level.nuancePrompt}</GameQuestion>
          </StaggerInView>
          {cards.map((c, i) => (
            <View key={c.text} style={styles.nuanceRow}>
              <Text style={styles.nuanceText}>{c.text}</Text>
              <Text
                style={[
                  styles.nuanceZone,
                  {
                    color:
                      placed[i] === 'influence' ? meta.accent : placed[i] === 'nuance' ? colors.sky : colors.inkMuted,
                  },
                ]}
              >
                {ZONES.find((z) => z.id === placed[i])?.label ?? ''}
              </Text>
              <PressableScale
                onPress={() => place(i, placed[i] === 'nuance' ? 'outside' : 'nuance')}
                accessibilityRole="button"
                accessibilityLabel={placed[i] === 'nuance' ? `Move ${c.text} back` : `Move ${c.text} to it depends`}
                style={[styles.nuanceBtn, { borderColor: placed[i] === 'nuance' ? colors.sky : colors.hairline }]}
              >
                <Text style={[styles.nuanceBtnText, { color: colors.sky }]}>
                  {placed[i] === 'nuance' ? 'Undo' : 'It depends'}
                </Text>
              </PressableScale>
            </View>
          ))}
          <Button title="Choose one action" onPress={() => setPhase('action')} color={meta.accent} style={styles.cta} />
          {nuanceCards.length > 0 ? (
            <InfoBanner>{`${nuanceCards.length} card(s) sit in “It depends.” That is an honest place to leave things.`}</InfoBanner>
          ) : null}
        </View>
      ) : null}

      {phase === 'action' ? (
        <View>
          <StaggerInView>
            <GameQuestion>{level.actionPrompt}</GameQuestion>
          </StaggerInView>
          {influenceCards.length === 0 ? (
            <StaggerInView>
              <GameBody>
                Nothing landed in your influence circle this round. That happens — and letting go wisely is the skill
                this game practises.
              </GameBody>
              <Button title="Continue" onPress={() => setPhase('reflection')} color={meta.accent} style={styles.cta} />
            </StaggerInView>
          ) : actionCard === null ? (
            influenceCards.map(({ c, i }) => (
              <GameChoiceCard
                key={c.text}
                label={c.text}
                index={i}
                accent={meta.accent}
                onPress={() => {
                  setActionCard(c.text);
                  void Haptics.selectionAsync().catch(() => undefined);
                }}
              />
            ))
          ) : (
            <>
              {(level.influenceActions[actionCard] ?? []).map((a, i) => (
                <GameChoiceCard
                  key={a}
                  label={a}
                  index={i}
                  accent={meta.accent}
                  selected={actionPicked === a}
                  onPress={() => {
                    setActionPicked(a);
                    onEvent('choice', `action:${a.slice(0, 30)}`);
                    track('choice', 'action-picked');
                  }}
                />
              ))}
              <Button
                title="Let it settle"
                onPress={() => setPhase('reflection')}
                color={meta.accent}
                style={styles.cta}
              />
            </>
          )}
        </View>
      ) : null}

      {phase === 'reflection' ? (
        <ReflectionSheet
          completion={level.finish.closing}
          reflectionPrompt={level.finish.reflectionPrompt}
          tryIt={actionPicked ?? level.finish.tryIt}
          ctaLabel="Save one action"
          onNext={onNextLevel}
          onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
          accent={meta.accent}
        />
      ) : null}
    </SharedGameShell>
  );
}

function GameChoiceCardSimple({
  label,
  index,
  accent,
  onPress,
}: {
  label: string;
  index: number;
  accent: string;
  onPress: () => void;
}) {
  return (
    <StaggerInView index={index}>
      <PressableScale onPress={onPress} accessibilityRole="radio" style={styles.nuanceBtnFull}>
        <Text style={styles.nuanceText}>{label}</Text>
        <Text style={{ color: accent }}>›</Text>
      </PressableScale>
    </StaggerInView>
  );
}
void GameChoiceCardSimple;

const styles = StyleSheet.create({
  ringsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
    marginVertical: spacing.lg,
  },
  ring: { width: 84, height: 84, borderRadius: 42, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  ringOuter: { width: 64, height: 64, borderRadius: 32 },
  tutorialRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  tutorialCard: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    minHeight: 120,
  },
  tutorialText: { ...type.headline, marginTop: spacing.sm },
  tutorialZone: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    lineHeight: 15,
    marginTop: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  cardStack: { marginVertical: spacing.md },
  staticLayer: { marginBottom: spacing.md },
  dragLayer: { position: 'absolute', left: 0, right: 0 },
  sortCard: {
    borderWidth: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    minHeight: 56,
  },
  sortCardText: { ...type.headline },
  sortCardZone: { fontFamily: 'Nunito_600SemiBold', fontSize: 11, lineHeight: 15, marginTop: 2 },
  pickHint: { ...type.caption, color: colors.inkMuted, marginTop: spacing.sm },
  zoneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
  },
  zoneText: { fontFamily: 'Nunito_700Bold', fontSize: 14, lineHeight: 19, flex: 1 },
  nuanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  nuanceText: { ...type.headline, flex: 1 },
  nuanceZone: { fontFamily: 'Nunito_600SemiBold', fontSize: 11, lineHeight: 15 },
  nuanceBtn: {
    borderWidth: 1,
    borderRadius: radius.full,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  nuanceBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 12, lineHeight: 16 },
  nuanceBtnFull: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  cta: { marginTop: spacing.lg },
});
