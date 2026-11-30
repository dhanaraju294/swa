import { useIsFocused } from '@react-navigation/native';
import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MASCOT_EMOTIONS, MASCOT_LABELS, SproutMascot } from '../../components/SproutMascot';
import type { MascotEmotion } from '../../components/SproutMascot';
import { colors } from '../../design-system/tokens';

/** Isolated review screen. No existing streak-to-mascot mapping is changed. */
export default function MascotDemoScreen() {
  const focused = useIsFocused();
  const [emotion, setEmotion] = useState<MascotEmotion>('idle');
  const [muted, setMuted] = useState(true);
  const [haptics, setHaptics] = useState(false);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.container, styles.centered]}>
        <Text style={styles.eyebrow}>SWA · Mascot studio</Text>
        <Text style={styles.title}>A little sprout. A lot of joy.</Text>
        <SproutMascot
          emotion={emotion}
          size={300}
          muted={muted}
          hapticsEnabled={haptics}
          active={focused && !paused}
          replayKey={replay}
        />
        <Text accessibilityLiveRegion="polite" style={styles.label}>
          {MASCOT_LABELS[emotion]}
        </Text>
        <View style={styles.grid}>
          {MASCOT_EMOTIONS.map((state) => (
            <Pressable
              key={state}
              accessibilityRole="button"
              accessibilityState={{ selected: state === emotion }}
              onPress={() => {
                setEmotion(state);
                setReplay((n) => n + 1);
              }}
              style={[styles.button, emotion === state && styles.selected]}
            >
              <Text style={[styles.buttonText, emotion === state && styles.selectedText]}>{MASCOT_LABELS[state]}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.settings}>
          <View style={styles.row}>
            <Text style={styles.buttonText}>Sound</Text>
            <Switch
              accessibilityLabel="Sound"
              value={!muted}
              onValueChange={(value) => setMuted(!value)}
              trackColor={{ true: colors.leaf, false: colors.paperSunken }}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.buttonText}>Haptics{Platform.OS === 'web' ? ' (native device only)' : ''}</Text>
            <Switch
              accessibilityLabel="Haptics"
              disabled={Platform.OS === 'web'}
              value={haptics}
              onValueChange={setHaptics}
              trackColor={{ true: colors.leaf, false: colors.paperSunken }}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.buttonText}>Pause animation</Text>
            <Switch
              accessibilityLabel="Pause animation"
              value={paused}
              onValueChange={setPaused}
              trackColor={{ true: colors.leaf, false: colors.paperSunken }}
            />
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setPaused(false);
            setReplay((n) => n + 1);
          }}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Replay this emotion</Text>
        </Pressable>
        <Text style={styles.note}>
          Sound and haptics are opt-in. System Reduce Motion is respected. Feedback pauses when this screen loses focus
          or the app backgrounds. Audio respects the device's silent-mode policy.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  centered: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.paper,
  },
  eyebrow: { fontFamily: 'Nunito_600SemiBold', fontSize: 12, lineHeight: 17, color: colors.leafInk, marginBottom: 16 },
  title: { fontFamily: 'Fraunces_600SemiBold', fontSize: 28, lineHeight: 36, color: colors.ink, textAlign: 'center' },
  label: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 22, color: colors.ink, marginVertical: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, maxWidth: 480 },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: colors.hairline,
    minHeight: 44,
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.leaf, borderColor: colors.leaf },
  buttonText: { color: colors.ink, fontFamily: 'Nunito_400Regular', fontSize: 14, lineHeight: 20 },
  selectedText: { color: colors.surface, fontFamily: 'Nunito_600SemiBold' },
  settings: { alignSelf: 'stretch', maxWidth: 480, width: '100%', marginVertical: 24, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  note: { maxWidth: 430, color: colors.inkSoft, textAlign: 'center', fontSize: 12, lineHeight: 19, marginTop: 24 },
});
