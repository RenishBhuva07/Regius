import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mic, Play, Square, RadioTower } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { Fonts } from '../../Theme/fonts';
import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import { Badge } from '../../Common/Badge';
import {
  SubScreenHeader,
  SUB_SCREEN_HEADER_HEIGHT,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useTheme } from '../../Theme/ThemeContext';
import { VOICES, VoiceOption } from './Components/types';
import { VoiceSettingsService } from '../../Services/VoiceSettingsService';
import { AudioPlayerService } from '../../Services/AudioPlayerService';
import { RegiusSpeechService } from '../../Services/RegiusSpeechService';
import { KokoroTTSService } from '../../Services/Kokoro/KokoroTTSService';
import { useOptionalVoiceWakeWord } from '../../Context/VoiceWakeWordContext';
import { SettingsBackgroundSvg } from './Components/SettingsBackgroundSvg';
import {
  VoiceWaveVisualizer,
  VoiceSpeedSelector,
  VoiceAutoSpeakCard,
  VoicePlaygroundCard,
  VoiceCardItem,
} from './VoiceStudio/Components';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';

const HEADER_HEIGHT = SUB_SCREEN_HEADER_HEIGHT;

export const VoiceStudioScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const voiceWakeWord = useOptionalVoiceWakeWord();
  const voiceWakeWordRef = React.useRef(voiceWakeWord);
  voiceWakeWordRef.current = voiceWakeWord;

  const [selectedVoiceId, setSelectedVoiceId] = useState('af_bella');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(true);

  // Audio preview state
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  // Kokoro real-time synthesis playground
  const [testText, setTestText] = useState(
    'Hello! This is Kokoro text to speech speaking in real time.',
  );
  const [synthesisState, setSynthesisState] = useState<
    'idle' | 'synthesizing' | 'speaking' | 'error'
  >('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Scroll tracking for reactive header layer
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  useEffect(() => {
    VoiceSettingsService.getSettings().then(saved => {
      if (saved.selectedVoiceId) setSelectedVoiceId(saved.selectedVoiceId);
      if (saved.speechSpeed) setSpeechSpeed(saved.speechSpeed);
      if (saved.autoSpeakReplies !== undefined)
        setAutoSpeakReplies(saved.autoSpeakReplies);
    });

    const unsub = AudioPlayerService.onPlaybackFinished(() => {
      setIsPlayingPreview(false);
      setPlayingVoiceId(null);
    });

    return () => {
      unsub();
      AudioPlayerService.stop();
      KokoroTTSService.stop();
      voiceWakeWordRef.current?.resumeAssistantFromSettings();
    };
  }, []);

  const selectedVoice = VOICES.find(v => v.id === selectedVoiceId) || VOICES[0];

  const handleSelectVoice = (voice: VoiceOption) => {
    Vibration.vibrate(20);
    setSelectedVoiceId(voice.id);
    VoiceSettingsService.setSelectedVoice(voice.id);
    RegiusSpeechService.warmupVoice(voice.id).catch(() => {});
    Toast.show({
      type: 'success',
      text1: 'Default Voice Set',
      text2: `${voice.name} (${voice.tag}) is now active.`,
    });
  };

  const handleTogglePreview = async (voiceId: string) => {
    Vibration.vibrate(20);
    if (isPlayingPreview && playingVoiceId === voiceId) {
      await AudioPlayerService.stop();
      setIsPlayingPreview(false);
      setPlayingVoiceId(null);
      return;
    }

    const voice = VOICES.find(v => v.id === voiceId);
    if (!voice) return;

    try {
      setIsPlayingPreview(true);
      setPlayingVoiceId(voiceId);
      await AudioPlayerService.play({
        id: voice.id,
        url: voice.previewUrl,
        title: voice.name,
        artist: 'Kokoro Neural Voice',
      });
    } catch {
      setIsPlayingPreview(false);
      setPlayingVoiceId(null);
      Toast.show({
        type: 'error',
        text1: 'Playback Error',
        text2: 'Could not play voice preview audio.',
      });
    }
  };

  const handleGenerateAndSpeak = async () => {
    if (!testText.trim()) return;
    Vibration.vibrate(30);

    try {
      setSynthesisState('synthesizing');
      setStatusMessage('Synthesizing neural speech with Kokoro-82M...');

      const audioUri = await KokoroTTSService.synthesize(
        testText,
        selectedVoice.kokoroVoiceId,
      );

      if (!audioUri) {
        setSynthesisState('error');
        setStatusMessage('On-device synthesis unavailable — showing text only.');
        setTimeout(() => {
          setSynthesisState('idle');
          setStatusMessage(null);
        }, 3000);
        return;
      }

      setSynthesisState('speaking');
      setStatusMessage(`Speaking with Kokoro ${selectedVoice.name}...`);

      await KokoroTTSService.speakAndWait(testText, {
        voiceId: selectedVoice.kokoroVoiceId,
      });

      setSynthesisState('idle');
      setStatusMessage(null);
    } catch {
      setSynthesisState('error');
      setStatusMessage('Failed to generate neural speech.');
      setTimeout(() => {
        setSynthesisState('idle');
        setStatusMessage(null);
      }, 3000);
    }
  };

  const handleStopSpeech = async () => {
    Vibration.vibrate(20);
    await KokoroTTSService.stop();
    setSynthesisState('idle');
    setStatusMessage(null);
  };

  const handleChangeSpeed = (speed: number) => {
    Vibration.vibrate(20);
    setSpeechSpeed(speed);
    VoiceSettingsService.setSpeechSpeed(speed);
    Toast.show({
      type: 'info',
      text1: 'Speed Updated',
      text2: `Speech playback rate set to ${speed}x`,
    });
  };

  const handleToggleAutoSpeak = (enabled: boolean) => {
    Vibration.vibrate(20);
    setAutoSpeakReplies(enabled);
    VoiceSettingsService.setAutoSpeakReplies(enabled);
  };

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

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      {/* Luxury Background Artwork */}
      <SettingsBackgroundSvg />

      {/* Scroll-Reactive Header */}
      <SubScreenHeader
        title="Voice Studio"
        subtitle="Neural TTS & Kokoro Engine"
        scrollY={scrollY}
        isScrolled={isScrolled}
        badge={{ label: 'KOKORO 82M', variant: 'purple' }}
        backAccessibilityLabel="Back to Settings"
      />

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
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Acoustic Master Console */}
        <View style={styles.heroCardShadowWrapper}>
          <View style={styles.heroCard}>
            <View style={styles.heroHeaderRow}>
              <View style={styles.heroTagRow}>
                <RadioTower
                  size={ResponsivePixels.size13}
                  color={Colors.LavenderPurple}
                  strokeWidth={2.4}
                />
                <Text style={styles.heroTagText}>ACOUSTIC MASTER CONSOLE</Text>
              </View>
              <Badge label="ACTIVE PERSONA" variant="green" size="sm" />
            </View>

            <View style={styles.heroTopRow}>
              <View style={styles.personaAvatarBox}>
                <Mic
                  size={ResponsivePixels.size22}
                  color={Colors.LavenderPurple}
                  strokeWidth={2.4}
                />
              </View>

              <View style={styles.heroVoiceInfo}>
                <Text style={styles.heroVoiceName}>{selectedVoice.name}</Text>
                <Text style={styles.heroVoiceDescription}>
                  {selectedVoice.personality} • {selectedVoice.accent}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleTogglePreview(selectedVoice.id)}
                style={styles.heroPreviewPlayBtn}
                accessibilityRole="button"
                accessibilityLabel={`Play preview for ${selectedVoice.name}`}
              >
                {isPlayingPreview && playingVoiceId === selectedVoice.id ? (
                  <Square
                    size={ResponsivePixels.size16}
                    color={Colors.PureWhite}
                    fill={Colors.PureWhite}
                  />
                ) : (
                  <Play
                    size={ResponsivePixels.size16}
                    color={Colors.PureWhite}
                    fill={Colors.PureWhite}
                  />
                )}
              </TouchableOpacity>
            </View>

            {/* 7-Band Dynamic Spectrum Visualizer */}
            <VoiceWaveVisualizer
              isActive={isPlayingPreview || synthesisState === 'speaking'}
            />

            {/* Persona Metas */}
            <View style={styles.heroTagsRow}>
              <Badge label={selectedVoice.tag} variant="purple" size="sm" />
              <Badge
                label={selectedVoice.gender.toUpperCase()}
                variant="neutral"
                size="sm"
              />
              <Badge label="82M PARAMS" variant="yellow" size="sm" />
            </View>
          </View>
        </View>

        {/* Speech Controls & Pacing Bento */}
        <Text style={[styles.sectionHeading, { color: canvasTextSecondary }]}>
          SPEECH CONTROLS & PACING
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

        {/* Neural Speech Playground */}
        <Text style={[styles.sectionHeading, { color: canvasTextSecondary }]}>
          NEURAL SPEECH PLAYGROUND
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

        {/* Kokoro Voice Catalog */}
        <Text style={[styles.sectionHeading, { color: canvasTextSecondary }]}>
          KOKORO VOICE CATALOG ({VOICES.length})
        </Text>

        <View
          style={[
            styles.voiceListCard,
            {
              backgroundColor: cardBg,
              borderColor: borderLight,
            },
          ]}
        >
          {VOICES.map((voice, idx) => {
            const isSelected = selectedVoiceId === voice.id;
            const isPreviewing =
              isPlayingPreview && playingVoiceId === voice.id;

            return (
              <React.Fragment key={voice.id}>
                <VoiceCardItem
                  voice={voice}
                  isSelected={isSelected}
                  isPreviewing={isPreviewing}
                  onSelectVoice={handleSelectVoice}
                  onTogglePreview={handleTogglePreview}
                  isDarkMode={isDarkMode}
                  textPrimary={textPrimary}
                  textSecondary={textSecondary}
                  borderLight={borderLight}
                  surfaceAlt={surfaceAlt}
                  themeAccent={themeAccent}
                  cardBg={cardBg}
                />
                {idx < VOICES.length - 1 && (
                  <View
                    style={[
                      styles.itemDivider,
                      { backgroundColor: borderLight },
                    ]}
                  />
                )}
              </React.Fragment>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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
    marginBottom: ResponsivePixels.size26,
  },
  heroCard: {
    borderRadius: ResponsivePixels.size24,
    borderWidth: 4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
    backgroundColor: Colors.NeroBlack,
    padding: ResponsivePixels.size20,
    overflow: 'hidden',
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ResponsivePixels.size16,
  },
  heroTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  heroTagText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size10_5,
    letterSpacing: 0.8,
    color: Colors.LavenderPurple,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ResponsivePixels.size18,
  },
  personaAvatarBox: {
    width: ResponsivePixels.size48,
    height: ResponsivePixels.size48,
    borderRadius: ResponsivePixels.size24,
    backgroundColor: withAlpha(Colors.LavenderPurple, 0.15),
    borderWidth: 1.5,
    borderColor: withAlpha(Colors.LavenderPurple, 0.3),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ResponsivePixels.size14,
  },
  heroVoiceInfo: {
    flex: 1,
  },
  heroVoiceName: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size20,
    color: Colors.PureWhite,
    letterSpacing: -0.4,
  },
  heroVoiceDescription: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    color: Colors.SteelMist,
    marginTop: ResponsivePixels.size2,
  },
  heroPreviewPlayBtn: {
    width: ResponsivePixels.size38,
    height: ResponsivePixels.size38,
    borderRadius: ResponsivePixels.size19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LavenderPurple,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },
  heroTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  sectionHeading: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    letterSpacing: 1.2,
    marginBottom: ResponsivePixels.size10,
    textTransform: 'uppercase',
  },
  settingsBentoCard: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1.5,
    padding: ResponsivePixels.size16,
    marginBottom: ResponsivePixels.size26,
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
  voiceListCard: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1.5,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
    marginBottom: ResponsivePixels.size20,
  },
  itemDivider: {
    height: 1,
  },
});

export default VoiceStudioScreen;
