// Games — the serene endless arcade hub.
// Ten Playbook games, each with its current endless level. Saved Try-It
// cards live here. A quiet consent switch governs the optional on-device
// gameplay notes. No scores anywhere.

import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PressableScale } from '../../src/design-system/PressableScale';
import { AnimatedNumber } from '../../src/design-system/motion/AnimatedNumber';
import { SkeletonPulse } from '../../src/design-system/motion/SkeletonPulse';
import { StaggerInView } from '../../src/design-system/motion/StaggerInView';
import { layout, colors, radius, spacing, type } from '../../src/design-system/tokens';
import { GameProgressStore, SwaGameTelemetry } from '../../src/games/engine/progress';
import { makeDeviceStore } from '../../src/games/engine/storage';
import type { GameProgress, GameId, SavedTryIt } from '../../src/games/engine/types';
import { SWA_GAMES, gameMeta } from '../../src/games/modules/registry';
import { useStreak } from '../../src/hooks/useAwareness';

const deviceStore = makeDeviceStore();
const progressStore = new GameProgressStore(deviceStore);
const telemetry = new SwaGameTelemetry(deviceStore, progressStore);

export default function GamesHubScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const { data: streakData } = useStreak();
  const [progress, setProgress] = useState<GameProgress | null>(null);

  const reload = useCallback(async () => {
    setProgress(await progressStore.load());
  }, []);

  useEffect(() => {
    if (isFocused) void reload();
  }, [isFocused, reload]);

  const openGame = (gameId: GameId, level?: number) => {
    router.push({ pathname: '/game', params: level ? { game: gameId, level: String(level) } : { game: gameId } });
  };

  const removeTryIt = async (id: string) => {
    await progressStore.removeTryIt(id);
    void reload();
  };

  const toggleConsent = async (value: boolean) => {
    await progressStore.setTelemetryConsent(value);
    void reload();
  };

  const continueGame = progress
    ? (Object.entries(progress.currentLevel) as [GameId, number][])
        .filter(([id, n]) => n > 1 || progress.completed[id] > 0)
        .sort((a, b) => b[1] - a[1])[0]
    : undefined;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, styles.centered]}
        showsVerticalScrollIndicator={false}
      >
        <StaggerInView>
          <Text style={styles.eyebrow}>Endless mindful arcade</Text>
          <Text style={styles.title}>Games</Text>
          <Text style={styles.subtitle}>
            Ten small games from the SWA playbook. Every level is composed fresh for you — and you can leave any of them
            at any moment.
          </Text>
        </StaggerInView>

        <StaggerInView index={1}>
          <View style={styles.metaRow}>
            <View style={styles.streakChip}>
              <Ionicons name="flame-outline" size={16} color={colors.gold} accessible={false} />
              <Text style={styles.streakText}>Reflection streak</Text>
              <AnimatedNumber
                value={streakData?.currentStreak ?? null}
                fontSize={16}
                lineHeight={22}
                color={colors.gold}
                accessibilityLabel="Reflection streak in days"
              />
              <Text style={styles.streakUnit}>days</Text>
            </View>
          </View>
        </StaggerInView>

        {progress && progress.tryIts.length > 0 ? (
          <StaggerInView index={2}>
            <Text style={styles.sectionLabel}>Saved try-it cards</Text>
            {progress.tryIts
              .slice(-6)
              .reverse()
              .map((t: SavedTryIt) => (
                <View key={t.id} style={styles.tryItCard}>
                  <View style={styles.tryItTextWrap}>
                    <Text style={styles.tryItGame}>{gameMeta(t.gameId).title}</Text>
                    <Text style={styles.tryItText}>{t.text}</Text>
                  </View>
                  <Pressable
                    onPress={() => void removeTryIt(t.id)}
                    accessibilityRole="button"
                    accessibilityLabel="Remove this card"
                    hitSlop={8}
                    style={styles.tryItRemove}
                  >
                    <Ionicons name="close" size={16} color={colors.inkMuted} accessible={false} />
                  </Pressable>
                </View>
              ))}
          </StaggerInView>
        ) : null}

        {continueGame && progress ? (
          <StaggerInView index={2}>
            <PressableScale
              onPress={() => openGame(continueGame[0], continueGame[1])}
              accessibilityRole="button"
              accessibilityLabel={`Continue ${gameMeta(continueGame[0]).title} at level ${continueGame[1]}`}
              style={styles.continueCard}
            >
              <View>
                <Text style={styles.continueLabel}>Continue</Text>
                <Text style={styles.continueTitle}>{gameMeta(continueGame[0]).title}</Text>
              </View>
              <View style={styles.continueLevel}>
                <Text style={styles.continueLevelLabel}>Level</Text>
                <AnimatedNumber
                  value={continueGame[1]}
                  fontSize={22}
                  lineHeight={28}
                  color={colors.paper}
                  accessibilityLabel={`Level ${continueGame[1]}`}
                />
              </View>
            </PressableScale>
          </StaggerInView>
        ) : null}

        {progress === null ? (
          <View style={styles.loadingWrap}>
            {[0, 1, 2, 3].map((i) => (
              <SkeletonPulse key={i} style={styles.skeleton} />
            ))}
          </View>
        ) : (
          SWA_GAMES.map((game, i) => (
            <StaggerInView key={game.id} index={i}>
              <PressableScale
                onPress={() => openGame(game.id, progress.currentLevel[game.id])}
                accessibilityRole="button"
                accessibilityLabel={`${game.title} — ${game.subtitle}. Level ${progress.currentLevel[game.id]}`}
                style={styles.gameCard}
              >
                <View style={[styles.gameIcon, { backgroundColor: game.accentSoft }]}>
                  <Ionicons name={game.icon} size={22} color={game.accent} accessible={false} />
                </View>
                <View style={styles.gameText}>
                  <Text style={styles.gameTitle}>{game.title}</Text>
                  <Text style={styles.gameSubtitle}>{game.subtitle}</Text>
                  <Text style={styles.gameInvitation}>{game.invitation}</Text>
                </View>
                <View style={styles.gameLevel}>
                  <Text style={styles.gameLevelLabel}>Level</Text>
                  <Text style={styles.gameLevelNum}>{progress.currentLevel[game.id]}</Text>
                </View>
              </PressableScale>
            </StaggerInView>
          ))
        )}

        <StaggerInView index={3}>
          <View style={styles.consentCard}>
            <View style={styles.consentTextWrap}>
              <Text style={styles.consentTitle}>Private gameplay notes</Text>
              <Text style={styles.consentBody}>
                If you turn this on, SWA keeps anonymous interaction notes on this device only — which choice categories
                you explored, whether you used a rewrite or a pause. Never your words. Off means nothing is recorded.
              </Text>
            </View>
            <Switch
              value={progress?.telemetryConsent ?? false}
              onValueChange={(v) => void toggleConsent(v)}
              trackColor={{ false: colors.hairline, true: colors.leaf }}
              thumbColor={colors.paper}
              accessibilityLabel="Private gameplay notes on this device"
            />
          </View>
          <Text style={styles.privacyNote}>
            Free-text reflections inside games stay on your screen only — they are never stored or shared.
          </Text>
        </StaggerInView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { flex: 1 },
  content: { paddingVertical: spacing.xl, paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  centered: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  eyebrow: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.leafInk,
  },
  title: { ...type.display, marginTop: spacing.sm },
  subtitle: { ...type.body, color: colors.inkMuted, marginTop: spacing.sm },
  metaRow: { flexDirection: 'row', marginTop: spacing.lg },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    minHeight: 44,
  },
  streakText: { fontFamily: 'Nunito_600SemiBold', fontSize: 12, lineHeight: 16, color: colors.inkMuted },
  streakUnit: { fontFamily: 'Nunito_600SemiBold', fontSize: 12, lineHeight: 16, color: colors.inkMuted },
  sectionLabel: {
    ...type.caption,
    color: colors.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  tryItCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  tryItTextWrap: { flex: 1 },
  tryItGame: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    lineHeight: 15,
    color: colors.leafInk,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tryItText: { ...type.body, color: colors.ink, marginTop: 2 },
  tryItRemove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  continueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.leafInk,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  continueLabel: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    lineHeight: 15,
    color: colors.leafSoft,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  continueTitle: { ...type.headline, color: colors.paper, marginTop: 2 },
  continueLevel: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  continueLevelLabel: { fontFamily: 'Nunito_600SemiBold', fontSize: 12, lineHeight: 16, color: colors.leafSoft },
  gameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  gameIcon: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  gameText: { flex: 1 },
  gameTitle: { ...type.headline },
  gameSubtitle: { ...type.caption, color: colors.inkMuted, marginTop: 1 },
  gameInvitation: { ...type.caption, color: colors.inkMuted, marginTop: spacing.xs },
  gameLevel: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  gameLevelLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 10,
    lineHeight: 14,
    color: colors.inkMuted,
    textTransform: 'uppercase',
  },
  gameLevelNum: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  loadingWrap: { marginTop: spacing.lg },
  skeleton: { height: 88, borderRadius: radius.lg, marginBottom: spacing.md },
  consentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTint,
    padding: spacing.lg,
    marginTop: spacing.xxl,
  },
  consentTextWrap: { flex: 1 },
  consentTitle: { ...type.headline },
  consentBody: { ...type.caption, color: colors.inkMuted, marginTop: spacing.xs },
  privacyNote: { ...type.caption, color: colors.inkMuted, marginTop: spacing.md, textAlign: 'center' },
});
