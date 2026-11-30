// GAME 9 — DISCOVER YOU (Values Explorer)
// Four waypoint stations across an illustrated-feel map, collectible value
// hints, then a constellation builder: pick up to five values, mark one as
// most important today, and keep the map editable. A snapshot — never a
// personality verdict.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView, StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import type { DiscoverYouLevel } from '../engine/types';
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

const BOTH = 'Both matter';
const NONE = 'None of these';

type Phase = 'welcome' | 'stations' | 'values' | 'map' | 'reflection';

const STATION_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Time: 'time-outline',
  Challenge: 'trail-sign-outline',
  Relationships: 'people-outline',
  Growth: 'trending-up-outline',
};

export function Game09DiscoverYou({
  meta,
  level,
  levelNumber,
  onExit,
  onEvent,
  onNextLevel,
}: {
  meta: GameMeta;
  level: DiscoverYouLevel;
  levelNumber: number;
  onExit: () => void;
  onEvent: GameEventFn;
  onNextLevel: () => void;
}) {
  const track = useGameTelemetry();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [stationIdx, setStationIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [values, setValues] = useState<string[]>([]);
  const [topValue, setTopValue] = useState<string | null>(null);

  const station = level.stations[stationIdx];

  const chooseStation = (label: string) => {
    setPicked((p) => [...p, label]);
    onEvent('choice', label.slice(0, 40));
    track('choice', label.slice(0, 30));
    void Haptics.selectionAsync().catch(() => undefined);
    if (stationIdx + 1 < level.stations.length) setStationIdx(stationIdx + 1);
    else setPhase('values');
  };

  const toggleValue = (v: string) => {
    void Haptics.selectionAsync().catch(() => undefined);
    setValues((prev) => {
      if (prev.includes(v)) {
        if (topValue === v) setTopValue(null);
        return prev.filter((x) => x !== v);
      }
      if (prev.length >= 5) return prev;
      return [...prev, v];
    });
  };

  return (
    <SharedGameShell
      meta={meta}
      levelNumber={levelNumber}
      stepLabel={
        phase === 'welcome'
          ? 'Welcome'
          : phase === 'stations'
            ? `Station ${stationIdx + 1} of ${level.stations.length}`
            : phase === 'values'
              ? 'Values selection'
              : phase === 'map'
                ? 'Your values map'
                : 'Reflection'
      }
      progress={
        phase === 'welcome'
          ? 0
          : phase === 'stations'
            ? ((stationIdx + 0.5) / level.stations.length) * 0.6
            : phase === 'values'
              ? 0.7
              : phase === 'map'
                ? 0.85
                : 1
      }
      onSkip={
        phase === 'stations'
          ? () => {
              onEvent('skip');
              track('skip');
              if (stationIdx + 1 < level.stations.length) setStationIdx(stationIdx + 1);
              else setPhase('values');
            }
          : undefined
      }
      onExit={onExit}
      onEvent={onEvent}
    >
      {phase === 'welcome' ? (
        <StaggerInView>
          <View style={styles.mapRow}>
            {level.stations.map((s, i) => (
              <View key={s.name} style={styles.waypoint}>
                <View style={[styles.waypointDot, { borderColor: meta.accent }]}>
                  <Ionicons
                    name={STATION_ICONS[s.name] ?? 'ellipse-outline'}
                    size={16}
                    color={meta.accent}
                    accessible={false}
                  />
                </View>
                {i < level.stations.length - 1 ? (
                  <View style={[styles.waypointLink, { backgroundColor: colors.hairline }]} />
                ) : null}
              </View>
            ))}
          </View>
          <GameTitle>{level.welcome.title}</GameTitle>
          <GameBody>{level.welcome.copy}</GameBody>
          <Button
            title="Begin at station one"
            onPress={() => setPhase('stations')}
            color={meta.accent}
            style={styles.cta}
          />
        </StaggerInView>
      ) : null}

      {phase === 'stations' ? (
        <View key={`station-${stationIdx}`}>
          <StaggerInView>
            <View style={styles.stationCard}>
              <View style={styles.stationHead}>
                <Ionicons
                  name={STATION_ICONS[station.name] ?? 'ellipse-outline'}
                  size={18}
                  color={meta.accent}
                  accessible={false}
                />
                <GameEyebrow accent={meta.accent}>{`Station ${stationIdx + 1} — ${station.name}`}</GameEyebrow>
              </View>
              <Text style={styles.stationPrompt}>{station.prompt}</Text>
            </View>
          </StaggerInView>
          {station.options.map((o, i) => (
            <GameChoiceCard
              key={o.label}
              label={o.label}
              tag={o.valueHint}
              index={i}
              accent={meta.accent}
              onPress={() => chooseStation(o.label)}
            />
          ))}
          <GameChoiceCard
            label={BOTH}
            index={station.options.length}
            accent={colors.sky}
            onPress={() => chooseStation(BOTH)}
          />
          <GameChoiceCard
            label={NONE}
            index={station.options.length + 1}
            accent={colors.inkMuted}
            onPress={() => chooseStation(NONE)}
          />
          <SkipTextButton
            label="Skip this station"
            onPress={() => {
              onEvent('skip');
              track('skip');
              if (stationIdx + 1 < level.stations.length) setStationIdx(stationIdx + 1);
              else setPhase('values');
            }}
          />
        </View>
      ) : null}

      {phase === 'values' ? (
        <View>
          <StaggerInView>
            <GameQuestion>
              Which of these matter to you right now? Choose up to five — or none. Your priorities can change over time.
            </GameQuestion>
            <Text style={styles.count}>{`${values.length} of 5 selected`}</Text>
          </StaggerInView>
          <View style={styles.valuesGrid}>
            {level.values.map((v, i) => (
              <StaggerInView key={v} index={i % 6} y={8}>
                <PressableScale
                  onPress={() => toggleValue(v)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ selected: values.includes(v) }}
                  style={[
                    styles.valueToken,
                    {
                      borderColor: values.includes(v) ? meta.accent : colors.hairline,
                      backgroundColor: values.includes(v) ? meta.accent : colors.surface,
                    },
                  ]}
                >
                  <Text style={[styles.valueTokenText, { color: values.includes(v) ? colors.paper : colors.ink }]}>
                    {v}
                  </Text>
                </PressableScale>
              </StaggerInView>
            ))}
          </View>
          <Button
            title={values.length > 0 ? 'Shape my values map' : 'Continue without picking'}
            onPress={() => setPhase(values.length > 0 ? 'map' : 'reflection')}
            color={meta.accent}
            style={styles.cta}
          />
        </View>
      ) : null}

      {phase === 'map' ? (
        <View>
          <StaggerInView>
            <GameEyebrow accent={meta.accent}>Values you selected today</GameEyebrow>
            <View style={styles.mapCard}>
              {values.map((v) => (
                <PressableScale
                  key={v}
                  onPress={() => toggleValue(v)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${v}`}
                  style={[styles.mapToken, { borderColor: topValue === v ? colors.gold : colors.hairline }]}
                >
                  {topValue === v ? <Ionicons name="star" size={14} color={colors.gold} accessible={false} /> : null}
                  <Text style={styles.mapTokenText}>{v}</Text>
                  <Ionicons name="close" size={12} color={colors.inkMuted} accessible={false} />
                </PressableScale>
              ))}
            </View>
            <GameQuestion>Tap the one that matters most today.</GameQuestion>
            <View style={styles.topRow}>
              {values.map((v) => (
                <PressableScale
                  key={v}
                  onPress={() => {
                    setTopValue(v);
                    void Haptics.selectionAsync().catch(() => undefined);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: topValue === v }}
                  style={[
                    styles.topChip,
                    {
                      borderColor: topValue === v ? colors.gold : colors.hairline,
                      backgroundColor: topValue === v ? colors.surfaceTint : colors.surface,
                    },
                  ]}
                >
                  <Text style={[styles.topChipText, { color: topValue === v ? colors.gold : colors.ink }]}>{v}</Text>
                </PressableScale>
              ))}
            </View>
            <InfoBanner>
              This is a snapshot of today — editable, saveable, discardable. Not a personality test.
            </InfoBanner>
            <Button
              title="Save my values map"
              onPress={() => setPhase('reflection')}
              color={meta.accent}
              style={styles.cta}
            />
          </StaggerInView>
        </View>
      ) : null}

      {phase === 'reflection' ? (
        <ReflectionSheet
          completion={level.finish.completion}
          reflectionPrompt={level.finish.reflectionPrompt}
          tryIt={topValue ? `Make a little more space for ${topValue} this week.` : level.finish.tryIt}
          ctaLabel="Save my values map"
          onNext={onNextLevel}
          onSaveTryIt={async () => onEvent('choice', 'try-it-saved')}
          accent={meta.accent}
        />
      ) : null}
    </SharedGameShell>
  );
}

const styles = StyleSheet.create({
  mapRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: spacing.lg },
  waypoint: { flexDirection: 'row', alignItems: 'center' },
  waypointDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waypointLink: { width: 28, height: 2 },
  stationCard: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  stationHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stationPrompt: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  count: { ...type.caption, color: colors.inkMuted, fontVariant: ['tabular-nums'], marginTop: spacing.xs },
  valuesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.md },
  valueToken: {
    borderWidth: 1,
    borderRadius: radius.full,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  valueTokenText: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, lineHeight: 18 },
  mapCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  mapToken: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: radius.full,
    minHeight: 40,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
  },
  mapTokenText: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, lineHeight: 18, color: colors.ink },
  topRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  topChip: {
    borderWidth: 1.5,
    borderRadius: radius.full,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  topChipText: { fontFamily: 'Nunito_700Bold', fontSize: 13, lineHeight: 18 },
  cta: { marginTop: spacing.lg },
});
