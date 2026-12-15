import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  AccessibilityInfo,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Play, Square, Check } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { Fonts } from '../../Theme/fonts';
import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import {
  SubScreenHeader,
  SUB_SCREEN_HEADER_HEIGHT,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useTheme, isLightColor } from '../../Theme/ThemeContext';
import { VOICES, VoiceOption } from './Components/types';
import { VoiceSettingsService } from '../../Services/VoiceSettingsService';
import { AudioPlayerService } from '../../Services/AudioPlayerService';
import { RegiusSpeechService } from '../../Services/RegiusSpeechService';
import { KokoroTTSService } from '../../Services/Kokoro/KokoroTTSService';
import { useOptionalVoiceWakeWord } from '../../Context/VoiceWakeWordContext';
import { SettingsBackgroundSvg } from './Components/SettingsBackgroundSvg';
import {
  VoiceAvatar,
  VoicePortraitBackdrop,
  VoiceSpeedSelector,
  VoiceAutoSpeakCard,
  VoicePlaygroundCard,
  VoiceCardItem,
} from './VoiceStudio/Components';
import { getVoiceVisualTheme } from './VoiceStudio/voiceThemes';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';

const HEADER_HEIGHT = SUB_SCREEN_HEADER_HEIGHT;

const DEFAULT_PLAYGROUND_SAMPLE =
  "Hi, I'm ready when you are. What would you like to get done today?";

type PreviewStatus = 'idle' | 'preparing' | 'playing';

export const VoiceStudioScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const voiceWakeWord = useOptionalVoiceWakeWord();
  const voiceWakeWordRef = useRef(voiceWakeWord);
  voiceWakeWordRef.current = voiceWakeWord;

  const [selectedVoiceId, setSelectedVoiceId] = useState('af_bella');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Audio preview state (hero + catalog)
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>('idle');
  const [previewVoiceId, setPreviewVoiceId] = useState<string | null>(null);
  const [heroPreviewError, setHeroPreviewError] = useState<string | null>(null);
  const [heroSize, setHeroSize] = useState({ width: 0, height: 0 });
  const previewRequestIdRef = useRef(0);

  // Voice playground synthesis state
  const [testText, setTestText] = useState(DEFAULT_PLAYGROUND_SAMPLE);
  const [synthesisState, setSynthesisState] = useState<
    'idle' | 'synthesizing' | 'speaking' | 'error'
  >('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const playgroundRequestIdRef = useRef(0);

  // Scroll tracking for reactive header layer
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  useEffect(() => {
    let isMounted = true;

    VoiceSettingsService.getSettings().then(saved => {
      if (!isMounted) return;
      if (saved.selectedVoiceId) setSelectedVoiceId(saved.selectedVoiceId);
      if (saved.speechSpeed) setSpeechSpeed(saved.speechSpeed);
      if (saved.autoSpeakReplies !== undefined) {
        setAutoSpeakReplies(saved.autoSpeakReplies);
      }
    });

    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(enabled => {
        if (isMounted && typeof enabled === 'boolean') {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const reduceMotionSub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      enabled => {
        if (isMounted) setReduceMotion(enabled);
      },
    );

    return () => {
      isMounted = false;
      previewRequestIdRef.current += 1;
      playgroundRequestIdRef.current += 1;
      reduceMotionSub?.remove?.();
      AudioPlayerService.stop();
      KokoroTTSService.stop();
      voiceWakeWordRef.current?.resumeAssistantFromSettings();
    };
  }, []);

  const selectedVoice =
    VOICES.find(v => v.id === selectedVoiceId) || VOICES[0];
  const selectedVoiceTheme = getVoiceVisualTheme(selectedVoice.kokoroVoiceId);

  const handleSelectVoice = useCallback((voice: VoiceOption) => {
    Vibration.vibrate(20);
    setSelectedVoiceId(voice.id);
    setHeroPreviewError(null);
    VoiceSettingsService.setSelectedVoice(voice.id);
    RegiusSpeechService.warmupVoice(voice.id).catch(() => {});
    Toast.show({
      type: 'success',
      text1: 'Default Voice Set',
      text2: `${voice.name} (${voice.tag}) is now active.`,
    });
  }, []);

  // Implementation note: Voice Studio uses Kokoro-82M through the existing TTS service. Engine branding is omitted from this screen’s UI.
  const handleTogglePreview = useCallback(
    async (voiceId: string) => {
      Vibration.vibrate(20);
      const requestId = ++previewRequestIdRef.current;
      setHeroPreviewError(null);

      // Keep one preview active at a time across hero, catalog, and playground
      if (synthesisState !== 'idle') {
        playgroundRequestIdRef.current += 1;
        await KokoroTTSService.stop();
        if (previewRequestIdRef.current !== requestId) return;
        setSynthesisState('idle');
        setStatusMessage(null);
      }

      if (previewVoiceId === voiceId && previewStatus !== 'idle') {
        await AudioPlayerService.stop();
        if (previewRequestIdRef.current !== requestId) return;
        setPreviewStatus('idle');
        setPreviewVoiceId(null);
        return;
      }

      const voice = VOICES.find(v => v.id === voiceId);
      if (!voice) return;

      setPreviewStatus('preparing');
      setPreviewVoiceId(voiceId);

      const ok = await AudioPlayerService.playWithCallbacks(
        {
          id: voice.id,
          url: voice.previewUrl,
          title: voice.name,
          artist: 'Regius Voice',
        },
        {
          onStart: () => {
            if (previewRequestIdRef.current !== requestId) return;
            setPreviewStatus('playing');
            setPreviewVoiceId(voiceId);
          },
          onEnded: () => {
            if (previewRequestIdRef.current !== requestId) return;
            setPreviewStatus('idle');
            setPreviewVoiceId(null);
          },
          onError: () => {
            if (previewRequestIdRef.current !== requestId) return;
            setPreviewStatus('idle');
            setPreviewVoiceId(null);
            if (voiceId === selectedVoice.id) {
              setHeroPreviewError('Could not play voice preview.');
            }
            Toast.show({
              type: 'error',
              text1: 'Playback Error',
              text2: 'Could not play voice preview audio.',
            });
          },
        },
      );

      if (!ok && previewRequestIdRef.current === requestId) {
        setPreviewStatus('idle');
        setPreviewVoiceId(null);
      }
    },
    [previewStatus, previewVoiceId, selectedVoice.id, synthesisState],
  );

  // Implementation note: Voice Studio uses Kokoro-82M through the existing TTS service. Engine branding is omitted from this screen’s UI.
  const handleGenerateAndSpeak = useCallback(async () => {
    if (!testText.trim()) return;
    Vibration.vibrate(30);
    const requestId = ++playgroundRequestIdRef.current;

    if (previewStatus !== 'idle') {
      previewRequestIdRef.current += 1;
      await AudioPlayerService.stop();
      setPreviewStatus('idle');
      setPreviewVoiceId(null);
    }

    try {
      setSynthesisState('synthesizing');
      setStatusMessage('Preparing voice sample...');

      const audioUri = await KokoroTTSService.synthesize(
        testText,
        selectedVoice.kokoroVoiceId,
      );

      if (playgroundRequestIdRef.current !== requestId) return;

      if (!audioUri) {
        setSynthesisState('error');
        setStatusMessage('Voice sample is unavailable right now.');
        setTimeout(() => {
          if (playgroundRequestIdRef.current === requestId) {
            setSynthesisState('idle');
            setStatusMessage(null);
          }
        }, 3000);
        return;
      }

      setSynthesisState('speaking');
      setStatusMessage(`Playing sample with ${selectedVoice.name}...`);

      await KokoroTTSService.speakAndWait(testText, {
        voiceId: selectedVoice.kokoroVoiceId,
      });

      if (playgroundRequestIdRef.current !== requestId) return;
      setSynthesisState('idle');
      setStatusMessage(null);
    } catch {
      if (playgroundRequestIdRef.current !== requestId) return;
      setSynthesisState('error');
      setStatusMessage('Could not play voice sample.');
      setTimeout(() => {
        if (playgroundRequestIdRef.current === requestId) {
          setSynthesisState('idle');
          setStatusMessage(null);
        }
      }, 3000);
    }
  }, [
    previewStatus,
    selectedVoice.kokoroVoiceId,
    selectedVoice.name,
    testText,
  ]);

  const handleStopSpeech = useCallback(async () => {
    Vibration.vibrate(20);
    playgroundRequestIdRef.current += 1;
    await KokoroTTSService.stop();
    setSynthesisState('idle');
    setStatusMessage(null);
  }, []);

  const handleChangeSpeed = useCallback((speed: number) => {
    Vibration.vibrate(20);
    setSpeechSpeed(speed);
    VoiceSettingsService.setSpeechSpeed(speed);
    Toast.show({
      type: 'info',
      text1: 'Speed Updated',
      text2: `Speech playback rate set to ${speed}x`,
    });
  }, []);

  const handleToggleAutoSpeak = useCallback((enabled: boolean) => {
    Vibration.vibrate(20);
    setAutoSpeakReplies(enabled);
    VoiceSettingsService.setAutoSpeakReplies(enabled);
  }, []);

  const bgMain =
    themeColors.Background ||
    (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
  const cardBg =
    themeColors.CardBackground ||
    (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
  const textPrimary =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.PureBlack);
  const textSecondary =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.SteelMist : Colors.SubtitleGray);
  const canvasTextSecondary =
    themeColors.CanvasTextSecondary ||
    (isDarkMode ? Colors.SteelMist : Colors.SubtitleGray);
  const borderLight =
    themeColors.BorderLight ||
    (isDarkMode ? Colors.CarbonSlate : Colors.RingBorder);
  const surfaceAlt =
    themeColors.SurfaceAlt ||
    (isDarkMode ? Colors.DarkSurfaceAlt : Colors.CreamSurfaceAlt);
  const themeAccent =
    themeColors.AccentLight ||
    themeColors.Accent ||
    Colors.LavenderPurple;

  const isHeroPreviewPlaying =
    previewStatus === 'playing' && previewVoiceId === selectedVoice.id;
  const isHeroPreviewPreparing =
    previewStatus === 'preparing' && previewVoiceId === selectedVoice.id;
  const heroBtnForeground = isLightColor(themeAccent)
    ? Colors.MidnightCharcoal
    : Colors.PureWhite;
  const reflowSelectedBadge = fontScale > 1.2;

  const heroPortraitSize = ResponsivePixels.size100;
  const heroAuraMargin = Math.max(6, Math.round(heroPortraitSize * 0.08));
  const heroPortraitCenterY =
    ResponsivePixels.size20 + heroPortraitSize / 2 + heroAuraMargin;

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      <SettingsBackgroundSvg />

      {/* Implementation note: Voice Studio uses Kokoro-82M through the existing TTS service. Engine branding is omitted from this screen’s UI. */}
      <SubScreenHeader
        title="Voice Studio"
        subtitle="Choose how your assistant sounds"
        scrollY={scrollY}
        isScrolled={isScrolled}
        backAccessibilityLabel="Back to Settings"
      />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + HEADER_HEIGHT + ResponsivePixels.size14,
              paddingBottom: insets.bottom + ResponsivePixels.size48,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {/* Selected Voice Hero */}
          <View style={styles.heroCardShadowWrapper}>
            <View
              onLayout={e => {
                const { width, height } = e.nativeEvent.layout;
                if (width !== heroSize.width || height !== heroSize.height) {
                  setHeroSize({ width, height });
                }
              }}
              style={styles.heroCard}
            >
              <VoicePortraitBackdrop
                theme={selectedVoiceTheme}
                width={heroSize.width}
                height={heroSize.height}
                centerX={heroSize.width / 2}
                centerY={heroPortraitCenterY}
                radius={ResponsivePixels.size120}
                idPrefix="hero"
              />

              <View
                style={[
                  styles.heroSelectedPill,
                  reflowSelectedBadge
                    ? styles.heroSelectedPillFlow
                    : styles.heroSelectedPillCorner,
                ]}
              >
                <Check
                  size={ResponsivePixels.size11}
                  color={Colors.ToastSuccessAccent}
                  strokeWidth={3}
                />
                <Text style={styles.heroSelectedText}>Selected</Text>
              </View>

              <View style={styles.heroCenteredStack}>
                <VoiceAvatar
                  kokoroVoiceId={selectedVoice.kokoroVoiceId}
                  size={heroPortraitSize}
                  ringColor={selectedVoiceTheme.primaryAccent}
                  ringWidth={2.5}
                  fallbackBgColor={withAlpha(
                    selectedVoiceTheme.primaryAccent,
                    0.18,
                  )}
                  fallbackIconColor={selectedVoiceTheme.primaryAccent}
                  isSpeaking={isHeroPreviewPlaying}
                  speakingPrimaryColor={selectedVoiceTheme.primaryAccent}
                  speakingSecondaryColor={selectedVoiceTheme.secondaryAccent}
                  reduceMotion={reduceMotion}
                />

                <Text style={styles.heroVoiceName}>{selectedVoice.name}</Text>

                <Text style={styles.heroVoiceMeta}>
                  {selectedVoice.tag} · {selectedVoice.accent}
                </Text>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => handleTogglePreview(selectedVoice.id)}
                  style={[
                    styles.heroPreviewPill,
                    {
                      backgroundColor: isHeroPreviewPlaying
                        ? withAlpha(selectedVoiceTheme.primaryAccent, 0.2)
                        : withAlpha(Colors.PureWhite, 0.08),
                      borderColor: withAlpha(
                        selectedVoiceTheme.primaryAccent,
                        isHeroPreviewPlaying ? 0.9 : 0.65,
                      ),
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isHeroPreviewPlaying
                      ? `Stop ${selectedVoice.name} preview`
                      : `Preview ${selectedVoice.name}`
                  }
                  accessibilityState={{ busy: isHeroPreviewPreparing }}
                >
                  <View style={styles.heroPreviewIconSlot}>
                    {isHeroPreviewPreparing ? (
                      <ActivityIndicator
                        size="small"
                        color={selectedVoiceTheme.primaryAccent}
                      />
                    ) : isHeroPreviewPlaying ? (
                      <Square
                        size={ResponsivePixels.size13}
                        color={selectedVoiceTheme.primaryAccent}
                        fill={selectedVoiceTheme.primaryAccent}
                      />
                    ) : (
                      <Play
                        size={ResponsivePixels.size13}
                        color={selectedVoiceTheme.primaryAccent}
                        fill={selectedVoiceTheme.primaryAccent}
                      />
                    )}
                  </View>
                  <Text style={styles.heroPreviewPillText}>
                    {isHeroPreviewPreparing
                      ? 'Preparing…'
                      : isHeroPreviewPlaying
                      ? 'Stop preview'
                      : 'Preview voice'}
                  </Text>
                  <View style={styles.heroPreviewIconSlot} />
                </TouchableOpacity>

                <View style={styles.heroStatusSlot}>
                  {isHeroPreviewPlaying ? (
                    <View style={styles.heroSpeakingRow}>
                      <View
                        style={[
                          styles.heroSpeakingDot,
                          {
                            backgroundColor: selectedVoiceTheme.primaryAccent,
                          },
                        ]}
                      />
                      <Text style={styles.heroSpeakingText}>Speaking</Text>
                    </View>
                  ) : heroPreviewError ? (
                    <Text style={styles.heroErrorText}>
                      {heroPreviewError}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>
          </View>

          {/* Voice Catalog */}
          <Text style={[styles.sectionHeading, { color: canvasTextSecondary }]}>
            VOICE CATALOG
          </Text>

          <View style={styles.voiceCatalogStack}>
            {VOICES.map(voice => {
              const isSelected = selectedVoiceId === voice.id;
              const isPreviewing =
                previewStatus === 'playing' && previewVoiceId === voice.id;
              const isPreviewLoading =
                previewStatus === 'preparing' && previewVoiceId === voice.id;

              return (
                <VoiceCardItem
                  key={voice.id}
                  voice={voice}
                  isSelected={isSelected}
                  isPreviewing={isPreviewing}
                  isPreviewLoading={isPreviewLoading}
                  onSelectVoice={handleSelectVoice}
                  onTogglePreview={handleTogglePreview}
                  isDarkMode={isDarkMode}
                  textPrimary={textPrimary}
                  textSecondary={textSecondary}
                  borderLight={borderLight}
                  surfaceAlt={surfaceAlt}
                  themeAccent={themeAccent}
                  cardBg={cardBg}
                  reduceMotion={reduceMotion}
                />
              );
            })}
          </View>

          {/* Playback Settings */}
          <Text style={[styles.sectionHeading, { color: canvasTextSecondary }]}>
            PLAYBACK SETTINGS
          </Text>

          <View
            style={[
              styles.settingsBentoCard,
              {
                backgroundColor: cardBg,
                borderColor: borderLight,
              },
            ]}
          >
            <VoiceSpeedSelector
              speechSpeed={speechSpeed}
              onChangeSpeed={handleChangeSpeed}
              borderLight={borderLight}
              surfaceAlt={surfaceAlt}
              textPrimary={textPrimary}
              themeAccent={themeAccent}
            />

            <View
              style={[styles.innerDivider, { backgroundColor: borderLight }]}
            />

            <VoiceAutoSpeakCard
              autoSpeakReplies={autoSpeakReplies}
              onToggleAutoSpeak={handleToggleAutoSpeak}
              isDarkMode={isDarkMode}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
            />
          </View>

          {/* Voice Playground */}
          <Text style={[styles.sectionHeading, { color: canvasTextSecondary }]}>
            VOICE PLAYGROUND
          </Text>

          <VoicePlaygroundCard
            testText={testText}
            onChangeTestText={setTestText}
            onSelectPreset={preset => {
              Vibration.vibrate(15);
              setTestText(preset);
            }}
            synthesisState={synthesisState}
            statusMessage={statusMessage}
            onSynthesize={handleGenerateAndSpeak}
            onStop={handleStopSpeech}
            cardBg={cardBg}
            borderLight={borderLight}
            surfaceAlt={surfaceAlt}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            themeAccent={themeAccent}
            buttonBg={themeColors.ButtonBackground}
            buttonTextColor={themeColors.ButtonText}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: ResponsivePixels.size16,
  },
  heroCardShadowWrapper: {
    borderRadius: ResponsivePixels.size24,
    backgroundColor: Colors.PureBlack,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
    marginBottom: ResponsivePixels.size24,
  },
  heroCard: {
    borderRadius: ResponsivePixels.size24,
    borderWidth: 4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
    backgroundColor: Colors.NeroBlack,
    paddingTop: ResponsivePixels.size18,
    paddingBottom: ResponsivePixels.size10,
    paddingHorizontal: ResponsivePixels.size18,
    overflow: 'hidden',
  },
  heroSelectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size14,
    backgroundColor: withAlpha(Colors.ToastSuccessAccent, 0.14),
    borderWidth: 1,
    borderColor: withAlpha(Colors.ToastSuccessAccent, 0.36),
    zIndex: 2,
  },
  heroSelectedPillCorner: {
    position: 'absolute',
    top: ResponsivePixels.size16,
    right: ResponsivePixels.size16,
  },
  heroSelectedPillFlow: {
    alignSelf: 'flex-end',
    marginBottom: ResponsivePixels.size8,
  },
  heroSelectedText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    color: Colors.ToastSuccessAccent,
  },
  heroCenteredStack: {
    alignItems: 'center',
  },
  heroVoiceName: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size24,
    color: Colors.PureWhite,
    letterSpacing: -0.4,
    marginTop: ResponsivePixels.size10,
    textAlign: 'center',
  },
  heroVoiceMeta: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13,
    color: Colors.SteelMist,
    marginTop: ResponsivePixels.size4,
    textAlign: 'center',
  },
  heroPreviewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size8,
    minWidth: ResponsivePixels.size180,
    maxWidth: '100%',
    minHeight: ResponsivePixels.size44,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    paddingHorizontal: ResponsivePixels.size16,
    paddingVertical: ResponsivePixels.size10,
    marginTop: ResponsivePixels.size12,
  },
  heroPreviewIconSlot: {
    width: ResponsivePixels.size20,
    height: ResponsivePixels.size20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPreviewPillText: {
    flexShrink: 1,
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13_5,
    lineHeight: ResponsivePixels.size18,
    color: Colors.PureWhite,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  heroStatusSlot: {
    minHeight: ResponsivePixels.size18,
    marginTop: ResponsivePixels.size6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSpeakingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  heroSpeakingDot: {
    width: ResponsivePixels.size6,
    height: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size3,
  },
  heroSpeakingText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.SteelMist,
  },
  heroErrorText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    color: Colors.CrimsonPulse,
    textAlign: 'center',
  },
  sectionHeading: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    letterSpacing: 1.2,
    marginBottom: ResponsivePixels.size10,
    textTransform: 'uppercase',
  },
  voiceCatalogStack: {
    gap: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size24,
  },
  settingsBentoCard: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1.5,
    padding: ResponsivePixels.size16,
    marginBottom: ResponsivePixels.size24,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  innerDivider: {
    height: 1,
    marginVertical: ResponsivePixels.size16,
  },
});

export default VoiceStudioScreen;
