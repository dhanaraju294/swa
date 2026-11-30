// /game — the fullscreen game route. ?game=<id>&level=<n>
// Loads the level from the InfiniteLevelEngine (prefetching the next two),
// renders the Playbook game module inside the SharedGameShell, and wires
// consent-aware telemetry + endless progression.

import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../src/design-system/Button';
import { SkeletonPulse } from '../src/design-system/motion/SkeletonPulse';
import { colors, layout, radius, spacing, type } from '../src/design-system/tokens';
import { getInfiniteLevelEngine } from '../src/games/engine/InfiniteLevelEngine';
import { GameProgressStore, SwaGameTelemetry } from '../src/games/engine/progress';
import { makeDeviceStore } from '../src/games/engine/storage';
import { GAME_IDS, type GameId, type GameLevel, type TelemetryKind } from '../src/games/engine/types';
import { Game01LoveYourself } from '../src/games/modules/Game01LoveYourself';
import { Game02BelieveInYou } from '../src/games/modules/Game02BelieveInYou';
import { Game03FeelToHeal } from '../src/games/modules/Game03FeelToHeal';
import { Game04GrowThroughLife } from '../src/games/modules/Game04GrowThroughLife';
import { Game05OneStepAtATime } from '../src/games/modules/Game05OneStepAtATime';
import { Game06FindYourCalm } from '../src/games/modules/Game06FindYourCalm';
import { Game07BetterTogether } from '../src/games/modules/Game07BetterTogether';
import { Game08LetItGo } from '../src/games/modules/Game08LetItGo';
import { Game09DiscoverYou } from '../src/games/modules/Game09DiscoverYou';
import { Game10SeeTheGood } from '../src/games/modules/Game10SeeTheGood';
import { gameMeta } from '../src/games/modules/registry';

const deviceStore = makeDeviceStore();
const progressStore = new GameProgressStore(deviceStore);
const telemetry = new SwaGameTelemetry(deviceStore, progressStore);

function isGameId(v: string | undefined | string[]): v is GameId {
  return typeof v === 'string' && (GAME_IDS as string[]).includes(v);
}

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ game?: string; level?: string }>();
  const gameId = isGameId(params.game) ? params.game : null;
  const levelParam = typeof params.level === 'string' ? Number(params.level) : NaN;
  const levelNumber = Number.isFinite(levelParam) && levelParam >= 1 ? Math.floor(levelParam) : 1;

  const [level, setLevel] = useState<GameLevel | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!gameId) return;
    setLevel(null);
    setFailed(false);
    try {
      const engine = getInfiniteLevelEngine();
      const next = await engine.loadLevel(gameId, levelNumber);
      engine.prefetch(gameId, levelNumber, 2);
      setLevel(next);
    } catch {
      setFailed(true);
    }
  }, [gameId, levelNumber]);

  useEffect(() => {
    void load();
  }, [load]);

  const dispatch = useCallback(
    (kind: TelemetryKind, category?: string) => {
      if (!gameId) return;
      void telemetry.dispatch({ gameId, level: levelNumber, kind, category });
    },
    [gameId, levelNumber],
  );

  const exit = useCallback(() => {
    if (router.canDismiss()) router.back();
    else router.replace('/(tabs)');
  }, [router]);

  const nextLevel = useCallback(async () => {
    if (!gameId) return;
    dispatch('level-complete');
    await progressStore.completeLevel(gameId, levelNumber);
    router.setParams({ level: String(levelNumber + 1) });
  }, [dispatch, gameId, levelNumber, router]);

  if (!gameId) {
    return (
      <View style={[styles.safe, styles.center]}>
        <Text style={styles.oopsTitle}>That game is not in the arcade.</Text>
        <Button
          title="Back to the arcade"
          onPress={() => router.replace('/(tabs)')}
          color={colors.leaf}
          style={styles.cta}
        />
      </View>
    );
  }

  const meta = gameMeta(gameId);

  if (failed) {
    return (
      <View style={[styles.safe, styles.center]}>
        <Text style={styles.oopsTitle}>This level did not compose cleanly.</Text>
        <Text style={styles.oopsBody}>Nothing was lost. Try it again whenever you like.</Text>
        <Button title="Try again" onPress={() => void load()} color={colors.leaf} style={styles.cta} />
        <Button title="Back to the arcade" variant="ghost" onPress={exit} style={styles.cta} />
      </View>
    );
  }

  if (!level) {
    return (
      <View style={styles.safe}>
        <View style={styles.loadingWrap}>
          {[0, 1, 2].map((i) => (
            <SkeletonPulse key={i} style={styles.skeleton} />
          ))}
        </View>
      </View>
    );
  }

  const shellProps = {
    meta,
    levelNumber,
    onExit: exit,
    onEvent: dispatch,
    onNextLevel: () => void nextLevel(),
  };

  switch (level.gameId) {
    case 'love-yourself':
      return <Game01LoveYourself level={level} {...shellProps} />;
    case 'believe-in-you':
      return <Game02BelieveInYou level={level} {...shellProps} />;
    case 'feel-to-heal':
      return <Game03FeelToHeal level={level} {...shellProps} />;
    case 'grow-through-life':
      return <Game04GrowThroughLife level={level} {...shellProps} />;
    case 'one-step-at-a-time':
      return <Game05OneStepAtATime level={level} {...shellProps} />;
    case 'find-your-calm':
      return <Game06FindYourCalm level={level} {...shellProps} />;
    case 'better-together':
      return <Game07BetterTogether level={level} {...shellProps} />;
    case 'let-it-go':
      return <Game08LetItGo level={level} {...shellProps} />;
    case 'discover-you':
      return <Game09DiscoverYou level={level} {...shellProps} />;
    case 'see-the-good':
      return <Game10SeeTheGood level={level} {...shellProps} />;
  }
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  loadingWrap: { padding: spacing.xl, paddingTop: spacing.xxl },
  skeleton: {
    height: 96,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  oopsTitle: { ...type.title, textAlign: 'center' },
  oopsBody: { ...type.body, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.sm },
  cta: { marginTop: spacing.lg, alignSelf: 'center', minWidth: 220 },
});
