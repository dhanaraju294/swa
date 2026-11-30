// SharedGameShell — the frame every SWA game plays inside.
// Universal escape hatches (Exit, Skip), a live progress bar, the Level pill,
// and the consent-aware SwaGameTelemetry dispatcher. No score ever appears.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { createContext, useContext } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { GameMeta } from './shared';
import { PressableScale } from '../../design-system/PressableScale';
import { SpringBar } from '../../design-system/motion/SpringBar';
import { layout, colors, radius, spacing, type } from '../../design-system/tokens';
import type { TelemetryKind } from '../engine/types';

export interface GameEventDispatcher {
  (kind: TelemetryKind, category?: string): void;
}
export type GameEventFn = GameEventDispatcher;

const noopDispatch: GameEventDispatcher = () => undefined;

const TelemetryContext = createContext<GameEventDispatcher>(noopDispatch);

export function useGameTelemetry(): GameEventDispatcher {
  return useContext(TelemetryContext);
}

export function SharedGameShell({
  meta,
  levelNumber,
  stepLabel,
  progress,
  onSkip,
  skipLabel = 'Skip this part',
  onExit,
  onEvent,
  children,
}: {
  meta: GameMeta;
  levelNumber: number;
  stepLabel: string;
  /** 0..1 */
  progress: number;
  onSkip?: () => void;
  skipLabel?: string;
  onExit: () => void;
  onEvent: GameEventDispatcher;
  children: React.ReactNode;
}) {
  return (
    <TelemetryContext.Provider value={onEvent}>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <PressableScale
            onPress={() => {
              void Haptics.selectionAsync().catch(() => undefined);
              onExit();
            }}
            accessibilityRole="button"
            accessibilityLabel="Exit game. You can leave at any time without penalty."
            style={styles.iconBtn}
            hitSlop={8}
          >
            <Ionicons name="close" size={22} color={colors.inkMuted} accessible={false} />
          </PressableScale>
          <View style={styles.headerCenter}>
            <Text style={styles.gameName} numberOfLines={1}>
              {meta.title}
            </Text>
            <View style={styles.stepRow}>
              <View style={[styles.levelDot, { backgroundColor: meta.accent }]} />
              <Text style={[styles.stepText, { color: meta.accent }]}>{`Level ${levelNumber}`}</Text>
              <Text style={styles.stepText}>·</Text>
              <Text style={styles.stepText}>{stepLabel}</Text>
            </View>
          </View>
          {onSkip ? (
            <PressableScale
              onPress={onSkip}
              accessibilityRole="button"
              accessibilityLabel={skipLabel}
              style={styles.skipWrap}
            >
              <Text style={styles.skip}>Skip</Text>
            </PressableScale>
          ) : (
            <View style={styles.skipWrap} />
          )}
        </View>
        <View style={styles.progressTrack}>
          <SpringBar progress={Math.max(0, Math.min(1, progress))} color={meta.accent} height={3} />
        </View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, styles.centered]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </TelemetryContext.Provider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  iconBtn: { width: 44, height: 44, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.sm },
  gameName: { ...type.headline },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  levelDot: { width: 6, height: 6, borderRadius: 3 },
  stepText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  skipWrap: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skip: { ...type.caption, color: colors.inkMuted },
  progressTrack: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  scroll: { flex: 1 },
  content: { paddingVertical: spacing.xl, paddingHorizontal: spacing.xl },
  centered: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
});
