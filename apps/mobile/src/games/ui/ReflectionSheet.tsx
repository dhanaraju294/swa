// ReflectionSheet — the closing moment every game shares.
// One reflection prompt, an optional private note (stays in component state,
// never stored), a distress pathway if the note needs one, an optional
// familiarity self-report, and the Try-It card with one-tap save.

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useGameTelemetry } from './SharedGameShell';
import { GameEyebrow, GameTitle, SkipTextButton } from './shared';
import { Button } from '../../design-system/Button';
import { PressableScale } from '../../design-system/PressableScale';
import { PopInView } from '../../design-system/motion/StaggerInView';
import { colors, radius, spacing, type } from '../../design-system/tokens';
import { scanForDistress } from '../engine/safety';
import type { FamiliarityRating, TelemetryKind } from '../engine/types';

const FAMILIARITY: { id: FamiliarityRating; label: string }[] = [
  { id: 'not-at-all', label: 'Not at all' },
  { id: 'a-little', label: 'A little' },
  { id: 'a-lot', label: 'A lot' },
];

export function ReflectionSheet({
  completion,
  reflectionPrompt,
  tryIt,
  ctaLabel,
  onNext,
  familiarityQuestion,
  onSaveTryIt,
  accent = colors.leaf,
}: {
  completion: string;
  reflectionPrompt: string;
  tryIt: string;
  ctaLabel: string;
  onNext: () => void;
  /** Optional familiarity question (Playbook: optional self-report). */
  familiarityQuestion?: string;
  onSaveTryIt?: () => Promise<void>;
  accent?: string;
}) {
  const track = useGameTelemetry();
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState('');
  const [showDistress, setShowDistress] = useState(false);
  const [familiarity, setFamiliarity] = useState<FamiliarityRating | null>(null);

  const handleNote = (text: string) => {
    setNote(text);
    const scan = scanForDistress(text);
    if (scan.distress && !showDistress) {
      setShowDistress(true);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    } else if (!scan.distress && showDistress) {
      setShowDistress(false);
    }
  };

  const rateFamiliarity = (id: FamiliarityRating) => {
    setFamiliarity(id);
    track('familiarity' as TelemetryKind, id);
  };

  return (
    <PopInView>
      <View style={styles.doneRow}>
        <Ionicons name="leaf-outline" size={20} color={accent} accessible={false} />
        <GameEyebrow accent={accent}>Level complete</GameEyebrow>
      </View>
      <GameTitle>{completion}</GameTitle>

      <Text style={styles.sectionLabel}>What did you notice?</Text>
      <Text style={styles.prompt}>{reflectionPrompt}</Text>

      <TextInput
        style={styles.noteInput}
        multiline
        placeholder="Optional — write a line or two. This stays on your device and is never stored or shown anywhere."
        placeholderTextColor={colors.inkMuted}
        value={note}
        onChangeText={handleNote}
        accessibilityLabel="Private reflection. Optional."
      />

      {showDistress ? (
        <View style={styles.distressCard}>
          <View style={styles.distressRow}>
            <Ionicons name="heart-outline" size={18} color={colors.clay} accessible={false} />
            <Text style={styles.distressTitle}>Thank you for trusting us with that</Text>
          </View>
          <Text style={styles.distressBody}>
            What you wrote sounds heavy, and you deserve support from a person, not a game. If you are in India,
            Tele-MANAS offers free, confidential help any time at 14416. Outside India, your local emergency number or a
            helpline you trust is there. Please consider reaching out to someone you trust today.
          </Text>
          <Text style={styles.distressNote}>Your note was never stored. Nothing was shared.</Text>
        </View>
      ) : null}

      {familiarityQuestion ? (
        <View style={{ marginTop: spacing.md }}>
          <Text style={styles.prompt}>{familiarityQuestion}</Text>
          <View style={styles.familiarityRow}>
            {FAMILIARITY.map((f) => (
              <PressableScale
                key={f.id}
                onPress={() => rateFamiliarity(f.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: familiarity === f.id }}
                style={[
                  styles.familiarityChip,
                  {
                    borderColor: familiarity === f.id ? accent : colors.hairline,
                    backgroundColor: familiarity === f.id ? accent : colors.surface,
                  },
                ]}
              >
                <Text style={[styles.familiarityText, { color: familiarity === f.id ? colors.paper : colors.ink }]}>
                  {f.label}
                </Text>
              </PressableScale>
            ))}
          </View>
        </View>
      ) : null}

      <View style={[styles.tryIt, { borderColor: accent }]}>
        <GameEyebrow accent={accent}>Try it today</GameEyebrow>
        <Text style={styles.tryItText}>{tryIt}</Text>
        {onSaveTryIt ? (
          <PressableScale
            onPress={async () => {
              if (saved) return;
              await onSaveTryIt();
              setSaved(true);
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
            }}
            accessibilityRole="button"
            accessibilityLabel="Save this action card"
            style={styles.saveBtn}
          >
            <Ionicons
              name={saved ? 'checkmark-circle' : 'bookmark-outline'}
              size={16}
              color={accent}
              accessible={false}
            />
            <Text style={[styles.saveText, { color: accent }]}>
              {saved ? 'Saved on this device' : 'Save this card'}
            </Text>
          </PressableScale>
        ) : null}
      </View>

      <Button title={ctaLabel} onPress={onNext} color={accent} style={styles.cta} />
      <SkipTextButton label="Not now — back to the arcade" onPress={onNext} />
    </PopInView>
  );
}

const styles = StyleSheet.create({
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm },
  sectionLabel: {
    ...type.caption,
    color: colors.inkMuted,
    marginTop: spacing.xl,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  prompt: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  noteInput: {
    ...type.body,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginTop: spacing.md,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  distressCard: {
    borderWidth: 1,
    borderColor: colors.clay,
    borderRadius: radius.md,
    backgroundColor: colors.paperSunken,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  distressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  distressTitle: { ...type.headline, color: colors.clay },
  distressBody: { ...type.body, color: colors.ink, marginTop: spacing.sm },
  distressNote: { ...type.caption, color: colors.inkMuted, marginTop: spacing.sm },
  familiarityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
  familiarityChip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  familiarityText: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, lineHeight: 18 },
  tryIt: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceTint,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.full,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  saveText: { fontFamily: 'Nunito_700Bold', fontSize: 13, lineHeight: 18 },
  tryItText: { ...type.body, marginTop: spacing.sm },
  cta: { marginTop: spacing.xl },
});
