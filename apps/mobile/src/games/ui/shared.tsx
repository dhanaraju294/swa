// Shared primitives for the SWA Games arcade — every module composes these.
// Spring-press cards, whisper hairlines, tabular-nums level pips, and choice
// architectures where skipping is always a first-class option.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { PressableScale } from '../../design-system/PressableScale';
import { StaggerInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';

export interface GameMeta {
  id: string;
  ordinal: number;
  title: string;
  subtitle: string;
  invitation: string;
  accent: string;
  accentSoft: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export const GameEyebrow: React.FC<{ children: string; accent?: string; style?: object }> = ({
  children,
  accent = colors.leafInk,
  style,
}) => <Text style={[styles.eyebrow, { color: accent }, style]}>{children}</Text>;

export const GameTitle: React.FC<{ children: string; style?: object }> = ({ children, style }) => (
  <Text style={[styles.title, style]}>{children}</Text>
);

export const GameBody: React.FC<{ children: string; style?: object }> = ({ children, style }) => (
  <Text style={[styles.body, style]}>{children}</Text>
);

export const GameQuestion: React.FC<{ children: string; style?: object }> = ({ children, style }) => (
  <Text style={[styles.question, style]}>{children}</Text>
);

const CHOICE_SPRING = { stiffness: 380, damping: 28 };

export function GameChoiceCard({
  label,
  tag,
  selected = false,
  accent = colors.leaf,
  index = 0,
  onPress,
}: {
  label: string;
  tag?: string;
  selected?: boolean;
  accent?: string;
  index?: number;
  onPress: () => void;
}) {
  const border = useSharedValue(0);
  const borderStyle = useAnimatedStyle(() => ({
    borderColor: border.value === 1 ? accent : colors.hairline,
    backgroundColor: border.value === 1 ? colors.surface : colors.surfaceTint,
  }));
  const handlePress = () => {
    border.value = withTiming(1, { duration: 90 });
    void Haptics.selectionAsync().catch(() => undefined);
    onPress();
  };
  return (
    <StaggerInView index={index}>
      <Animated.View style={[styles.choiceCard, borderStyle]}>
        <PressableScale
          onPress={handlePress}
          accessibilityRole="radio"
          accessibilityState={{ selected }}
          accessibilityLabel={label}
          style={styles.choiceInner}
        >
          <Text style={styles.choiceLabel}>{label}</Text>
          {tag ? <Text style={[styles.choiceTag, { color: accent }]}>{tag}</Text> : null}
          {selected ? (
            <Ionicons name="checkmark" size={16} color={accent} style={styles.choiceCheck} accessible={false} />
          ) : null}
        </PressableScale>
      </Animated.View>
    </StaggerInView>
  );
}

export function ChipOption({
  label,
  selected = false,
  accent = colors.dusk,
  index = 0,
  onPress,
}: {
  label: string;
  selected?: boolean;
  accent?: string;
  index?: number;
  onPress: () => void;
}) {
  return (
    <StaggerInView index={index} y={8}>
      <PressableScale
        onPress={() => {
          void Haptics.selectionAsync().catch(() => undefined);
          onPress();
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ selected }}
        accessibilityLabel={label}
        style={[
          styles.chip,
          { borderColor: selected ? accent : colors.hairline, backgroundColor: selected ? accent : colors.surface },
        ]}
      >
        <Text style={[styles.chipLabel, { color: selected ? colors.paper : colors.ink }]}>{label}</Text>
      </PressableScale>
    </StaggerInView>
  );
}

/** Jagged = inner critic. Soft = inner friend. The shapes carry the meaning. */
export function SharpBubble({ text, align = 'left' }: { text: string; align?: 'left' | 'right' }) {
  return (
    <View style={[styles.bubbleRow, align === 'right' && { justifyContent: 'flex-end' }]}>
      <View style={[styles.bubbleSharp, align === 'right' && styles.bubbleRight]}>
        <Text style={[styles.bubbleText, { color: colors.clay }]}>{text}</Text>
      </View>
    </View>
  );
}

export function SoftBubble({ text, align = 'right' }: { text: string; align?: 'left' | 'right' }) {
  return (
    <View style={[styles.bubbleRow, align === 'right' && { justifyContent: 'flex-end' }]}>
      <View style={[styles.bubbleSoft, align === 'right' && styles.bubbleRight]}>
        <Text style={[styles.bubbleText, { color: colors.leafInk }]}>{text}</Text>
      </View>
    </View>
  );
}

export function SkipTextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.skipBtn}>
      <Text style={styles.skipText}>{label}</Text>
    </PressableScale>
  );
}

export function LevelPips({
  total,
  current,
  accent = colors.leaf,
}: {
  total: number;
  current: number;
  accent?: string;
}) {
  return (
    <View style={styles.pipsRow} accessibilityLabel={`Part ${current} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.pip, { backgroundColor: i < current ? accent : colors.hairline }]} />
      ))}
    </View>
  );
}

export function LevelPill({ level, accent }: { level: number; accent: string }) {
  return (
    <View style={[styles.levelPill, { borderColor: accent }]}>
      <Text style={[styles.levelPillText, { color: accent }]}>{`Level ${level}`}</Text>
    </View>
  );
}

export function TryItCardView({
  text,
  saved,
  accent,
  onSave,
}: {
  text: string;
  saved: boolean;
  accent: string;
  onSave: () => void;
}) {
  return (
    <View style={[styles.tryItCard, { borderColor: accent }]}>
      <GameEyebrow accent={accent}>Try it today</GameEyebrow>
      <Text style={styles.tryItText}>{text}</Text>
      <PressableScale
        onPress={onSave}
        disabled={saved}
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Saved' : 'Save this action card'}
        style={[styles.tryItBtn, { borderColor: accent, opacity: saved ? 0.6 : 1 }]}
      >
        <Ionicons
          name={saved ? 'checkmark-circle-outline' : 'bookmark-outline'}
          size={16}
          color={accent}
          accessible={false}
        />
        <Text style={[styles.tryItBtnText, { color: accent }]}>
          {saved ? 'Saved on this device' : 'Save this card'}
        </Text>
      </PressableScale>
    </View>
  );
}

export function InfoBanner({ children, tone = 'quiet' }: { children: React.ReactNode; tone?: 'quiet' | 'warm' }) {
  return (
    <View style={[styles.banner, tone === 'warm' && { backgroundColor: colors.surfaceTint, borderColor: colors.gold }]}>
      <Text style={styles.bannerText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: { ...type.title, marginTop: spacing.sm },
  body: { ...type.body, color: colors.inkMuted, marginTop: spacing.sm },
  question: { ...type.headline, marginTop: spacing.lg, marginBottom: spacing.sm },
  choiceCard: { borderWidth: 1, borderRadius: radius.md, marginBottom: spacing.md, overflow: 'hidden' },
  choiceInner: { minHeight: 52, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, justifyContent: 'center' },
  choiceLabel: { ...type.headline, color: colors.ink },
  choiceTag: { fontFamily: 'Nunito_600SemiBold', fontSize: 11, lineHeight: 15, marginTop: 2 },
  choiceCheck: { position: 'absolute', right: spacing.lg, top: 0, bottom: 0, textAlignVertical: 'center' },
  chip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipLabel: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, lineHeight: 18 },
  bubbleRow: { flexDirection: 'row', marginVertical: spacing.sm },
  bubbleRight: { borderTopRightRadius: 4 },
  bubbleSharp: {
    backgroundColor: colors.paperSunken,
    borderRadius: radius.md,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderStyle: 'dashed',
    padding: spacing.md,
    maxWidth: 300,
  },
  bubbleSoft: {
    backgroundColor: colors.leafSoft,
    borderRadius: radius.md,
    borderBottomRightRadius: 4,
    padding: spacing.md,
    maxWidth: 300,
  },
  bubbleText: { ...type.body, color: colors.ink },
  skipBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
  skipText: { ...type.caption, color: colors.inkMuted, textDecorationLine: 'underline' },
  pipsRow: { flexDirection: 'row', gap: 6, marginTop: spacing.sm },
  pip: { width: 14, height: 3, borderRadius: 2 },
  levelPill: { borderWidth: 1, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  levelPillText: { fontFamily: 'Nunito_700Bold', fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
  tryItCard: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    marginTop: spacing.lg,
  },
  tryItText: { ...type.body, marginTop: spacing.sm },
  tryItBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.full,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  tryItBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 13, lineHeight: 18 },
  banner: {
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.paperSunken,
    marginTop: spacing.md,
  },
  bannerText: { ...type.caption, color: colors.inkMuted },
});
