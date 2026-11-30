import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TextInput, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseCompletion } from '../../components/ExerciseCompletion';
import { Button } from '../../design-system/Button';
import { PetalMark } from '../../design-system/PetalMark';
import { PressableScale } from '../../design-system/PressableScale';
import { WritingLineInput } from '../../design-system/WritingLineInput';
import { PopInView, SkeletonPulse, SpringBar, StaggerInView } from '../../design-system/motion';
import { layout, colors, spacing, radius } from '../../design-system/tokens';
import { useDailyCatalog, useDailyDay, useSaveJourneyPart, useStoredPartAnswers } from '../../hooks/useDailyJourney';
import { useUI } from '../../hooks/useUI';
import { shouldCelebrateExercise } from '../../journey/completionCelebration';
import type { JourneyPart, JourneySession, JourneyStep } from '../../journey/types';

const PARTS: JourneyPart[] = ['morning', 'exercise', 'evening'];

// Part-of-day markers: the hue means the time of day. Nothing else gets color.
const PART_META: Record<JourneyPart, { label: string; tint: string; soft: string }> = {
  morning: {
    label: 'Morning',
    tint: colors.goldSoft,
    soft: colors.gold,
  },
  exercise: {
    label: 'Practice',
    tint: colors.leafSoft,
    soft: colors.leaf,
  },
  evening: {
    label: 'Evening',
    tint: colors.duskSoft,
    soft: colors.dusk,
  },
};

const DEFAULT_FACES = ['1', '2', '3', '4', '5'];

function sessionOf(content: NonNullable<ReturnType<typeof useDailyDay>['content']>, part: JourneyPart): JourneySession {
  return content[part];
}

function parseAnswerDraft(raw: string | undefined): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
    );
  } catch {
    return {};
  }
}

export default function SessionScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const celebrationSound = useUI((state) => state.celebrationSoundEnabled);
  const celebrationHaptics = useUI((state) => state.celebrationHapticsEnabled);
  const setCelebrationSound = useUI((state) => state.setCelebrationSoundEnabled);
  const params = useLocalSearchParams<{ day?: string; part?: string }>();
  const { exerciseDay, reflectionDay, statusByDay, loading: catalogLoading } = useDailyCatalog();
  const partParam = Array.isArray(params.part) ? params.part[0] : params.part;
  const part = (PARTS.includes(partParam as JourneyPart) ? partParam : 'morning') as JourneyPart;
  const currentFlowDay = part === 'exercise' ? exerciseDay : reflectionDay;
  const requestedDay = parseInt(Array.isArray(params.day) ? params.day[0] : params.day || '', 10);
  const requestedIsSaved = Number.isFinite(requestedDay) && Boolean(statusByDay[requestedDay]?.[part]);
  // Older saved sessions can still be reviewed, but an incomplete future day
  // cannot be opened ahead of its own flow's current step.
  const day =
    Number.isFinite(requestedDay) && requestedDay > 0
      ? requestedDay <= currentFlowDay || requestedIsSaved
        ? requestedDay
        : currentFlowDay
      : currentFlowDay;

  const { content, loading, refresh: refreshDay } = useDailyDay(day);
  const { savePart, saving, error: saveError, clearError: clearSaveError } = useSaveJourneyPart();
  const { stored, storedKey, loading: storedLoading } = useStoredPartAnswers(day, part);
  const sessionDraftKey = `journey-${part}-${day}`;
  const localAnswerDraft = useUI((state) => state.journalDrafts[sessionDraftKey]);
  const setJournalDraft = useUI((state) => state.setJournalDraft);
  const clearJournalDraft = useUI((state) => state.clearJournalDraft);

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [rewardDay, setRewardDay] = useState<number | null>(null);
  const [unexpectedSaveError, setUnexpectedSaveError] = useState('');

  const mountedRef = useRef(true);
  const viewKeyRef = useRef(sessionDraftKey);
  viewKeyRef.current = sessionDraftKey;
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const savingRef = useRef(false);
  const advancingRef = useRef(false);

  const session = content ? sessionOf(content, part) : null;
  const steps = session?.steps ?? [];
  const step = steps[stepIndex];
  const progressValue = steps.length ? (stepIndex + 1) / steps.length : 0;

  const persistAnswers = useCallback(
    (next: Record<string, string>) => {
      answersRef.current = next;
      setAnswers(next);
      setJournalDraft(sessionDraftKey, JSON.stringify(next));
    },
    [sessionDraftKey, setJournalDraft],
  );

  const canContinue = useMemo(() => {
    if (!step) return false;
    if (step.optional || step.allowSkip) return true;
    if (step.type === 'notice' || step.type === 'info') return true;
    if (step.type === 'breathe' || step.type === 'countdown') return true;
    if (step.type === 'text' || step.type === 'one-line') return true;

    const answer = answers[step.id];
    if (!answer) return false;
    if (step.type === 'tap' || step.type === 'choice') {
      return !answer.startsWith('other:') || Boolean(answer.slice('other:'.length).trim());
    }
    if (step.type === 'chips' || step.type === 'multitap') {
      try {
        const selected = JSON.parse(answer) as unknown;
        return (
          Array.isArray(selected) &&
          selected.some(
            (item) =>
              typeof item === 'string' &&
              Boolean(item.trim()) &&
              (!item.startsWith('Other: ') || Boolean(item.slice('Other: '.length).trim())),
          )
        );
      } catch {
        return answer.split(',').some((item) => item.trim());
      }
    }
    return true;
  }, [answers, step]);

  const write = useCallback(
    (value: string) => {
      if (!step) return;
      setUnexpectedSaveError('');
      clearSaveError();
      persistAnswers({ ...answersRef.current, [step.id]: value });
    },
    [clearSaveError, persistAnswers, step?.id],
  );

  const goNext = useCallback(
    async (forceSkip = false) => {
      if (!session || !content || savingRef.current || advancingRef.current) return;

      const currentAnswers = answersRef.current;
      const finalAnswers =
        forceSkip && step
          ? {
              ...currentAnswers,
              [step.id]: currentAnswers[step.id] || '__skip__',
            }
          : currentAnswers;
      if (forceSkip) persistAnswers(finalAnswers);
      setUnexpectedSaveError('');
      clearSaveError();

      if (stepIndex < steps.length - 1) {
        advancingRef.current = true;
        setStepIndex((index) => index + 1);
        return;
      }

      savingRef.current = true;
      try {
        const result = await savePart(day, part, finalAnswers);
        if (result.error) return;
        clearJournalDraft(sessionDraftKey);
        if (!mountedRef.current || viewKeyRef.current !== sessionDraftKey) return;
        Keyboard.dismiss();
        setRewardDay(shouldCelebrateExercise(part, result) ? day : null);
        setDone(true);
      } catch (error) {
        console.warn('Could not save this journey step:', error);
        setUnexpectedSaveError('Could not save this activity. Your answers are still here; please try again.');
      } finally {
        savingRef.current = false;
      }
    },
    [
      session,
      content,
      step,
      stepIndex,
      steps.length,
      savePart,
      day,
      part,
      clearSaveError,
      clearJournalDraft,
      sessionDraftKey,
      persistAnswers,
    ],
  );

  // Hydrate submitted answers first, otherwise restore this flow's unfinished
  // local draft. The key guard prevents stale in-flight reads from replacing a
  // different day/part and keeps post-save refreshes from resetting the screen.
  const hydratedKey = useRef<string | null>(null);
  const storedKeyForView = `${part}-${day}`;
  const storedReady = !storedLoading && storedKey === storedKeyForView;
  useEffect(() => {
    advancingRef.current = false;
  }, [stepIndex]);
  useEffect(() => {
    if (!storedReady) return;
    if (hydratedKey.current === storedKeyForView) return;
    hydratedKey.current = storedKeyForView;
    advancingRef.current = false;
    setStepIndex(0);
    setDone(false);
    setRewardDay(null);
    setUnexpectedSaveError('');
    clearSaveError();
    const restored = stored?.answers ?? parseAnswerDraft(localAnswerDraft);
    if (stored) clearJournalDraft(sessionDraftKey);
    answersRef.current = { ...restored };
    setAnswers({ ...restored });
  }, [storedReady, storedKeyForView, stored, localAnswerDraft, clearSaveError, clearJournalDraft, sessionDraftKey]);

  // Keep the saved reward visible while catalog listeners refresh in the background.
  // Reopening/editing a saved exercise, reflections and failed saves never reach this branch.
  if (done && rewardDay !== null) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.paper }]}>
        <ExerciseCompletion
          day={rewardDay}
          active={isFocused}
          soundEnabled={celebrationSound}
          hapticsEnabled={celebrationHaptics}
          onSoundChange={setCelebrationSound}
          onContinue={() => router.replace('/(tabs)')}
        />
      </SafeAreaView>
    );
  }

  if (catalogLoading || loading || !storedReady) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <SkeletonPulse width={140} height={20} radius={8} />
          <SkeletonPulse height={120} radius={20} style={{ marginTop: 20 }} />
          <SkeletonPulse height={48} radius={14} style={{ marginTop: 20 }} />
          <Text style={styles.body} accessibilityLabel="Loading your activity">
            Loading this activity…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!content || !session) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>This activity could not be loaded.</Text>
          <Text style={styles.body}>Your saved progress is unchanged. Please try again.</Text>
          <Button
            title="Try again"
            onPress={refreshDay}
            loading={loading}
            disabled={loading}
            style={{ marginTop: spacing.lg }}
          />
          <Button title="Back" onPress={() => router.back()} variant="ghost" style={{ marginTop: spacing.sm }} />
        </View>
      </SafeAreaView>
    );
  }

  const meta = PART_META[part];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: meta.tint }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <PressableScale
            onPress={() => router.back()}
            hitSlop={14}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close activity"
            accessibilityHint="Your unfinished answers are saved on this device."
          >
            <Ionicons name="close" size={20} color={colors.inkSoft} accessible={false} />
            <Text style={styles.close}>Close</Text>
          </PressableScale>
          <Text style={styles.headerTitle}>
            Day {day} · {meta.label}
          </Text>
          <View style={{ width: 72 }} accessible={false} />
        </View>

        <View
          style={styles.barTrack}
          accessibilityRole="progressbar"
          accessibilityLabel={`${meta.label} progress`}
          accessibilityValue={{
            min: 0,
            max: 100,
            now: Math.round((done ? 1 : progressValue) * 100),
          }}
        >
          <SpringBar progress={done ? 1 : progressValue} color={meta.soft} trackColor="rgba(255,255,255,0.75)" />
        </View>

        {stored && !done ? (
          <View style={styles.editingBanner}>
            <Text style={styles.editingText}>
              You already completed this — your answers are loaded. Change anything, then save again.
            </Text>
          </View>
        ) : null}

        {done ? (
          <View style={styles.doneWrap}>
            <PopInView>
              <View style={styles.doneCard}>
                <PetalMark size={56} />
                <Text style={styles.eyebrow}>{session.eyebrow}</Text>
                <Text style={styles.doneTitle}>That's it.</Text>
                <Text style={styles.doneBody}>
                  {part === 'exercise'
                    ? `You completed Exercise Day ${day}. Your progress is saved.`
                    : `You completed the ${meta.label.toLowerCase()} reflection for Day ${day}. Your progress is saved.`}
                </Text>
                <View style={{ height: spacing.xl }} />
                <Button title="Back to the path" onPress={() => router.back()} />
              </View>
            </PopInView>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={[styles.scroll, styles.centered]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.screenCard}>
              <View style={styles.kickerRow}>
                <Text style={styles.eyebrow}>{step?.kicker || session.eyebrow || 'Self-awareness'}</Text>
                <Text style={styles.stepBadge} accessibilityLabel={`Step ${stepIndex + 1} of ${steps.length}`}>
                  {stepIndex + 1} of {steps.length}
                </Text>
              </View>

              <StaggerInView key={stepIndex} index={0} y={10}>
                <Text style={styles.prompt} accessibilityRole="header">
                  {step?.prompt}
                </Text>
                {step?.hint ? <Text style={styles.hint}>{step.hint}</Text> : null}
                {step ? (
                  <StepRenderer step={step} value={answers[step.id]} onChange={write} accent={meta.soft} />
                ) : null}
              </StaggerInView>

              {saveError || unexpectedSaveError ? (
                <View style={styles.saveErrorBox}>
                  <Text style={styles.saveErrorText} accessibilityRole="alert" accessibilityLiveRegion="polite">
                    {saveError || unexpectedSaveError}
                  </Text>
                </View>
              ) : null}

              <View style={styles.navRow}>
                <Button
                  title={
                    step?.type === 'notice' || step?.type === 'info'
                      ? step.cta || 'Continue'
                      : stepIndex === steps.length - 1
                        ? 'Save this moment'
                        : 'Continue'
                  }
                  onPress={() => goNext(false)}
                  disabled={!canContinue || saving}
                  loading={saving}
                  style={styles.primaryBtn}
                />
                {step?.allowSkip ? (
                  <PressableScale
                    onPress={() => goNext(true)}
                    disabled={saving}
                    style={styles.skipBtn}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={session.skipLabel || "That's enough for now"}
                  >
                    <Text style={styles.skipText}>{session.skipLabel || "That's enough for now"}</Text>
                  </PressableScale>
                ) : null}
              </View>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function StepRenderer({
  step,
  value,
  onChange,
  accent,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  switch (step.type) {
    case 'notice':
    case 'info':
      return <InfoBody step={step} accent={accent} />;
    case 'scale':
      return <ScaleBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'slider':
      return <SliderBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'truefalse':
    case 'quiz':
      return <TrueFalseBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'chips':
    case 'multitap':
      return <MultiChoiceBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'breathe':
      return <BreatheBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'spin':
      return <SpinBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'countdown':
      return <CountdownBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'text':
    case 'one-line':
      return <TextPromiseBody step={step} value={value} onChange={onChange} />;
    case 'this-or-that':
      return <ThisOrThatBody step={step} value={value} onChange={onChange} accent={accent} />;
    case 'tap':
    case 'choice':
    default:
      return <TapChoiceBody step={step} value={value} onChange={onChange} accent={accent} />;
  }
}

// 1. Single Choice / Tap Cards
function TapChoiceBody({
  step,
  value,
  onChange,
  accent,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const options = step.options || [];
  const isOtherActive = Boolean(value?.startsWith('other:'));
  const otherText = isOtherActive && value ? value.replace('other:', '') : '';

  return (
    <View style={styles.optionStack} accessibilityRole="radiogroup" accessibilityLabel={step.prompt || 'Choose one'}>
      {options.map((opt) => {
        const isOptOther = opt.isOther || opt.id === 'other';
        const isSelected = isOptOther ? isOtherActive : value === opt.id || value === opt.label;
        return (
          <View key={opt.id} style={{ marginBottom: 10 }}>
            <PressableScale
              onPress={() => onChange(isOptOther ? `other:${otherText}` : opt.label)}
              style={[styles.optionCard, isSelected && styles.optionCardActive]}
              accessibilityRole="radio"
              accessibilityLabel={opt.label}
              accessibilityState={{ checked: isSelected, selected: isSelected }}
            >
              <View style={styles.optionContent}>
                {opt.emoji ? (
                  <Text style={styles.optionEmoji} accessible={false}>
                    {opt.emoji}
                  </Text>
                ) : null}
                <Text style={[styles.optionLabel, isSelected && styles.optionLabelActive]}>{opt.label}</Text>
              </View>
              <View style={[styles.radioDot, isSelected && styles.radioDotActive]} accessible={false}>
                {isSelected ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
              </View>
            </PressableScale>

            {isOptOther && isSelected ? (
              <TextInput
                style={styles.otherInput}
                placeholder="Type your answer here..."
                placeholderTextColor={colors.inkMuted}
                value={otherText}
                onChangeText={(text) => onChange(`other:${text}`)}
                accessibilityLabel="Your other answer"
                accessibilityHint="Type a short answer"
                returnKeyType="done"
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function MultiChoiceBody({
  step,
  value,
  onChange,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const options = step.options || [];
  const selectedList = useMemo(() => {
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }, [value]);

  const toggle = (label: string) => {
    const nextList = selectedList.includes(label)
      ? selectedList.filter((item) => item !== label)
      : [...selectedList, label];
    onChange(JSON.stringify(nextList));
  };

  const hasOther = options.some((option) => option.isOther || option.id === 'other');
  const otherSelected = selectedList.some((item) => item.startsWith('Other: '));
  const customText = otherSelected
    ? (selectedList.find((item) => item.startsWith('Other: ')) || '').replace('Other: ', '')
    : '';

  return (
    <View style={styles.optionStack}>
      {options.map((option) => {
        const isOther = option.isOther || option.id === 'other';
        const selected = isOther ? otherSelected : selectedList.includes(option.label);
        return (
          <PressableScale
            key={option.id}
            onPress={() => {
              if (isOther) {
                const next = otherSelected
                  ? selectedList.filter((item) => !item.startsWith('Other: '))
                  : [...selectedList, `Other: ${customText}`];
                onChange(JSON.stringify(next));
              } else {
                toggle(option.label);
              }
            }}
            style={[styles.optionCard, selected && styles.optionCardActive]}
            accessibilityRole="checkbox"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, selected }}
          >
            <View style={styles.optionContent}>
              {option.emoji ? (
                <Text style={styles.optionEmoji} accessible={false}>
                  {option.emoji}
                </Text>
              ) : null}
              <Text style={[styles.optionLabel, selected && styles.optionLabelActive]}>{option.label}</Text>
            </View>
            <View style={[styles.multiBox, selected && styles.multiBoxActive]} accessible={false}>
              {selected ? <Ionicons name="checkmark" size={13} color="#FFFFFF" /> : null}
            </View>
          </PressableScale>
        );
      })}
      {hasOther && otherSelected ? (
        <TextInput
          style={styles.otherInput}
          placeholder="Other (type here)..."
          placeholderTextColor={colors.inkMuted}
          value={customText}
          onChangeText={(text) => {
            const next = selectedList.filter((item) => !item.startsWith('Other: '));
            onChange(JSON.stringify([...next, `Other: ${text}`]));
          }}
          accessibilityLabel="Your other answer"
          accessibilityHint="Type a short answer"
          returnKeyType="done"
        />
      ) : null}
    </View>
  );
}

function ScaleBody({
  step,
  value,
  onChange,
  accent,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const lowLabel = step.low || step.labels?.[0] || 'Low';
  const highLabel = step.high || step.labels?.[step.labels.length - 1] || 'High';

  return (
    <View style={styles.scaleCard}>
      <View
        style={styles.scaleRow}
        accessibilityRole="radiogroup"
        accessibilityLabel={step.prompt || 'Choose a rating'}
      >
        {[1, 2, 3, 4, 5].map((number) => {
          const selected = value === String(number);
          return (
            <PressableScale
              key={number}
              style={[styles.scaleBtn, selected && styles.scaleBtnActive]}
              onPress={() => onChange(String(number))}
              accessibilityRole="radio"
              accessibilityLabel={`${number} of 5`}
              accessibilityHint={`${lowLabel} to ${highLabel}`}
              accessibilityState={{ checked: selected, selected }}
            >
              <Text style={[styles.scaleBtnText, selected && styles.scaleBtnTextActive]}>{number}</Text>
            </PressableScale>
          );
        })}
      </View>
      <View style={styles.scaleEnds}>
        <Text style={styles.scaleEndText}>1 · {lowLabel}</Text>
        <Text style={styles.scaleEndText}>{highLabel} · 5</Text>
      </View>
    </View>
  );
}

function SliderBody({
  step,
  value,
  onChange,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const faces = step.faces && step.faces.length > 0 ? step.faces : DEFAULT_FACES;
  const numVal = parseInt(value || '3', 10);
  const faceIdx = Math.max(0, Math.min(faces.length - 1, Math.round(((numVal - 1) / 4) * (faces.length - 1))));
  const currentFace = faces[faceIdx] || '3';
  const lowLabel = step.low || 'Low';
  const highLabel = step.high || 'High';

  return (
    <View style={styles.faceSliderCard}>
      <View style={styles.faceDisplay} accessibilityLiveRegion="polite">
        <Text style={styles.bigFace} accessible={false}>
          {currentFace}
        </Text>
        <Text style={styles.faceValue}>{numVal} / 5</Text>
      </View>
      <View
        style={styles.scaleRow}
        accessibilityRole="radiogroup"
        accessibilityLabel={step.prompt || 'Choose a rating'}
      >
        {[1, 2, 3, 4, 5].map((number) => {
          const selected = numVal === number && value !== undefined;
          return (
            <PressableScale
              key={number}
              style={[styles.scaleBtn, selected && styles.scaleBtnActive]}
              onPress={() => onChange(String(number))}
              accessibilityRole="radio"
              accessibilityLabel={`${number} of 5`}
              accessibilityHint={`${lowLabel} to ${highLabel}`}
              accessibilityState={{ checked: selected, selected }}
            >
              <Text style={[styles.scaleBtnText, selected && styles.scaleBtnTextActive]}>{number}</Text>
            </PressableScale>
          );
        })}
      </View>
      <View style={styles.scaleEnds}>
        <Text style={styles.scaleEndText}>1 · {lowLabel}</Text>
        <Text style={styles.scaleEndText}>{highLabel} · 5</Text>
      </View>
    </View>
  );
}

function TrueFalseBody({
  step,
  value,
  onChange,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const options =
    step.options && step.options.length > 0
      ? step.options
      : [
          { id: 'true', label: "Yes, that's me" },
          { id: 'false', label: 'Not really' },
        ];
  const revealText = step.reveal || step.fact;

  return (
    <View style={styles.optionStack} accessibilityRole="radiogroup" accessibilityLabel={step.prompt || 'Choose one'}>
      {options.map((option) => {
        const selected = value === option.id || value === option.label;
        return (
          <PressableScale
            key={option.id}
            onPress={() => onChange(option.label)}
            style={[styles.optionCard, selected && styles.optionCardActive]}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, selected }}
          >
            <Text style={[styles.optionLabel, selected && styles.optionLabelActive]}>{option.label}</Text>
            <View style={[styles.radioDot, selected && styles.radioDotActive]} accessible={false}>
              {selected ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
            </View>
          </PressableScale>
        );
      })}
      {value && revealText ? (
        <View style={styles.revealBox}>
          <Text style={styles.revealLabel}>A closer look</Text>
          <Text style={styles.revealText}>{revealText}</Text>
        </View>
      ) : null}
    </View>
  );
}

function BreatheBody({
  step,
  value,
  onChange,
  accent,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [secondsLeft, setSecondsLeft] = useState(12);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setActive(false);
    setPhase('Inhale');
    setSecondsLeft(12);
  }, [step.id]);

  const start = () => {
    if (active) return;
    setActive(true);
    setSecondsLeft(12);
    let count = 12;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      count -= 1;
      setSecondsLeft(count);
      if (count > 8) setPhase('Inhale');
      else if (count > 4) setPhase('Hold');
      else if (count > 0) setPhase('Exhale');
      else {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        setActive(false);
        onChange('Breathe session completed');
      }
    }, 1000);
  };

  return (
    <View style={styles.breatheWrap}>
      <View
        style={[styles.breatheCircle, { borderColor: accent }]}
        accessible
        accessibilityLabel={active ? `${phase}, ${secondsLeft} seconds remaining` : 'Breathing exercise ready'}
      >
        <Text style={styles.breathePhase} accessible={false}>
          {active ? phase : 'Ready'}
        </Text>
        <Text style={styles.breatheSeconds} accessible={false}>
          {active ? `${secondsLeft}s` : '12s'}
        </Text>
      </View>
      <Text style={styles.breatheLabel}>{step.body || 'Breathe in... Hold... Breathe out slowly.'}</Text>
      {!active ? (
        <Button
          title={value ? 'Done — tap to repeat' : 'Start breathing exercise'}
          onPress={start}
          style={{ width: '100%', marginTop: 12 }}
        />
      ) : null}
    </View>
  );
}

function SpinBody({
  step,
  value,
  onChange,
  accent,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const options = step.options || [];
  const [spinning, setSpinning] = useState(false);
  const [display, setDisplay] = useState(value || 'Tap spin to reveal your challenge');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setSpinning(false);
    setDisplay(value || 'Tap spin to reveal your challenge');
  }, [step.id, value]);

  const spin = () => {
    if (!options.length || spinning) return;
    setSpinning(true);
    let count = 0;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const randomOption = options[Math.floor(Math.random() * options.length)].label;
      setDisplay(randomOption);
      count += 1;
      if (count > 10) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        setSpinning(false);
        const chosen = options[Math.floor(Math.random() * options.length)].label;
        setDisplay(chosen);
        onChange(chosen);
      }
    }, 100);
  };

  return (
    <View style={styles.spinCard}>
      <View
        style={[styles.spinResultBox, value && styles.spinResultBoxSelected]}
        accessible
        accessibilityLabel={value ? `Challenge selected: ${display}` : display}
        accessibilityLiveRegion="polite"
      >
        <Text style={styles.spinText} accessible={false}>
          {display}
        </Text>
      </View>
      <Button
        title={spinning ? 'Spinning...' : value ? 'Spin again' : 'Spin'}
        onPress={spin}
        disabled={spinning}
        loading={spinning}
        style={{ width: '100%', marginTop: 16 }}
      />
    </View>
  );
}

function CountdownBody({
  step,
  value,
  onChange,
  accent,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  const totalSeconds = step.seconds || 10;
  const [seconds, setSeconds] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
    setSeconds(totalSeconds);
  }, [step.id, totalSeconds]);

  const start = () => {
    if (running) return;
    setRunning(true);
    let left = totalSeconds;
    setSeconds(totalSeconds);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      left -= 1;
      setSeconds(left);
      if (left <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
        onChange('Countdown completed');
      }
    }, 1000);
  };

  return (
    <View style={styles.countdownWrap}>
      <View
        style={[styles.countdownRing, { borderColor: accent }]}
        accessible
        accessibilityLabel={value ? 'Countdown completed' : `${seconds} seconds remaining`}
        accessibilityLiveRegion="polite"
      >
        {value ? (
          <Ionicons name="checkmark" size={36} color={colors.leafInk} accessible={false} />
        ) : (
          <Text style={styles.countdownNum} accessible={false}>
            {seconds}
          </Text>
        )}
      </View>
      <Text style={styles.countdownLabel}>{value ? 'Completed. Nicely done.' : 'Take this moment right now.'}</Text>
      {!running && !value ? (
        <Button title="Start timer" onPress={start} style={{ width: '100%', marginTop: 16 }} />
      ) : null}
    </View>
  );
}

function TextPromiseBody({
  step,
  value,
  onChange,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.writingWrap}>
      <WritingLineInput
        value={value && value !== '__skip__' ? value : ''}
        onChangeText={onChange}
        placeholder={step.placeholder || 'Type here... a few honest words are enough'}
        accessibilityLabel={step.prompt || 'Your reflection'}
        accessibilityHint={step.optional ? 'Optional response' : 'Your answer is saved on this device.'}
        returnKeyType="default"
        multiline
      />
    </View>
  );
}

function InfoBody({ step, accent }: { step: JourneyStep; accent: string }) {
  return (
    <View style={styles.insightCard}>
      <Text style={styles.insightLabel}>{step.insightTitle || 'Why this matters'}</Text>
      <Text style={styles.insightBody}>
        {step.body || 'You have taken another conscious step inward today. Keep building your daily momentum.'}
      </Text>
    </View>
  );
}

function ThisOrThatBody({
  step,
  value,
  onChange,
  accent,
}: {
  step: JourneyStep;
  value?: string;
  onChange: (v: string) => void;
  accent: string;
}) {
  if (!step.left || !step.right) return null;
  return (
    <View style={{ gap: 12 }} accessibilityRole="radiogroup" accessibilityLabel={step.prompt || 'Choose one'}>
      {[step.left, step.right].map((option) => {
        const selected = value === option.id || value === option.label;
        return (
          <PressableScale
            key={option.id}
            onPress={() => onChange(option.label)}
            style={[styles.optionCard, selected && styles.optionCardActive]}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, selected }}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.optionLabel, selected && styles.optionLabelActive]}>{option.label}</Text>
              {option.sub ? <Text style={styles.optionSub}>{option.sub}</Text> : null}
            </View>
            <View style={[styles.radioDot, selected && styles.radioDotActive]} accessible={false}>
              {selected ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },

  safe: { flex: 1, backgroundColor: colors.paper },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeBtn: {
    minWidth: 72,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    justifyContent: 'flex-start',
    paddingHorizontal: 8,
  },
  close: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
  },
  headerTitle: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    marginHorizontal: spacing.lg,
  },
  editingBanner: {
    marginHorizontal: spacing.lg,
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  editingText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.ink,
  },
  scroll: { padding: 8, paddingBottom: 40 },
  screenCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 24,
  },
  kickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  eyebrow: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
  },
  stepBadge: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
    fontVariant: ['tabular-nums'],
  },
  prompt: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 24,
    fontWeight: '600',
    color: colors.ink,
    lineHeight: 32,
    marginBottom: 12,
  },
  hint: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: colors.inkSoft,
    lineHeight: 20,
    marginBottom: 16,
  },
  navRow: { marginTop: 24 },
  saveErrorBox: {
    backgroundColor: colors.errorSoft,
    borderRadius: radius.sm,
    padding: 12,
    marginTop: 12,
  },
  saveErrorText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    lineHeight: 19,
    color: colors.error,
  },
  primaryBtn: { width: '100%' },
  skipBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  skipText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
  },
  optionStack: { marginTop: 8 },
  optionCard: {
    minHeight: 52,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionCardActive: { borderColor: colors.leaf, backgroundColor: colors.leafSoft },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  optionEmoji: { fontSize: 20, marginRight: 12 },
  optionLabel: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
    flex: 1,
  },
  optionLabelActive: { color: colors.leafInk, fontFamily: 'Nunito_600SemiBold' },
  optionSub: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
    marginTop: 4,
  },
  radioDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.writingLine,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  radioDotActive: { borderColor: colors.leaf, backgroundColor: colors.leaf },
  multiBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.writingLine,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  multiBoxActive: { borderColor: colors.leaf, backgroundColor: colors.leaf },
  otherInput: {
    minHeight: 44,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.sm,
    padding: 12,
    marginTop: 8,
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: colors.ink,
  },
  scaleCard: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.md,
    padding: 16,
    marginTop: 8,
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  scaleBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleBtnActive: { backgroundColor: colors.leaf, borderColor: colors.leaf },
  scaleBtnText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  scaleBtnTextActive: { color: colors.surface },
  scaleEnds: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  scaleEndText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
  },
  faceSliderCard: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.md,
    padding: 16,
    marginTop: 8,
  },
  faceDisplay: { alignItems: 'center', marginBottom: 12 },
  bigFace: { fontSize: 34, lineHeight: 44, marginBottom: 4, color: colors.ink, fontFamily: 'Fraunces_600SemiBold' },
  faceValue: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
    fontVariant: ['tabular-nums'],
  },
  revealBox: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.sm,
    padding: 16,
    marginTop: 12,
  },
  revealLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    lineHeight: 17,
    color: colors.goldInk,
    marginBottom: 4,
  },
  revealText: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: colors.ink,
    lineHeight: 20,
  },
  breatheWrap: { alignItems: 'center', paddingVertical: 16 },
  breatheCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginBottom: 16,
  },
  breathePhase: {
    fontSize: 20,
    fontFamily: 'Fraunces_600SemiBold',
    color: colors.ink,
  },
  breatheSeconds: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  breatheLabel: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    textAlign: 'center',
    color: colors.inkSoft,
    lineHeight: 21,
  },
  spinCard: { alignItems: 'center', marginTop: 8 },
  spinResultBox: {
    width: '100%',
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.md,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
  },
  spinResultBoxSelected: { borderColor: colors.leaf, backgroundColor: colors.leafSoft },
  spinText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
    textAlign: 'center',
  },
  countdownWrap: { alignItems: 'center', paddingVertical: 16 },
  countdownRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginBottom: 16,
  },
  countdownNum: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  countdownLabel: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 20,
  },
  writingWrap: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.sm,
    padding: 16,
    marginTop: 8,
  },
  insightCard: {
    backgroundColor: colors.leafSoft,
    borderRadius: radius.md,
    padding: 20,
    marginTop: 8,
  },
  insightLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    lineHeight: 17,
    color: colors.leafInk,
    marginBottom: 8,
  },
  insightBody: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    color: colors.ink,
    lineHeight: 22,
  },
  emptyTitle: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'center',
  },
  body: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  doneWrap: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  doneCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 28,
    alignItems: 'center',
  },
  doneTitle: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '600',
    color: colors.ink,
    marginVertical: 8,
  },
  doneBody: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 22,
  },
});
