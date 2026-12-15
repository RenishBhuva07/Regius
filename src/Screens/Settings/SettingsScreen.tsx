import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
  StatusBar,
  Easing,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { Colors } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import {
  VoiceSettingsService,
  DEFAULT_VOICE_SETTINGS,
} from '../../Services/VoiceSettingsService';
import { KokoroTTSService } from '../../Services/Kokoro/KokoroTTSService';
import { AudioPlayerService } from '../../Services/AudioPlayerService';
import { RegiusSpeechService } from '../../Services/RegiusSpeechService';
import { ReminderVoiceScriptService } from '../../Services/Reminders/ReminderVoiceScriptService';
import type { VoiceOption } from './Components';
import { useVoiceWakeWord } from '../../Context/VoiceWakeWordContext';
import { useMilestones } from '../../Context/MilestoneContext';
import { useReminders } from '../../Context/ReminderContext';
import {
  VOICES,
  useSettingsTheme,
  SettingsHeader,
  SETTINGS_HEADER_HEIGHT,
  ProfileCard,
  DefaultVoiceSection,
  AppearanceSection,
  AiWorkflowSection,
  StorageSection,
  AccountSupportSection,
  SettingsFooter,
  SettingsBackgroundSvg,
  ClearCacheModal,
  WakeWordSection,
  MilestoneSection,
} from './Components';

export type { VoiceOption };
export { VOICES };

import { loadProfileData } from '../../Utils/profileStorage';

const SettingsScreen: React.FC = () => {
  const { bgMain, isDarkMode, accentDeep } = useSettingsTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const [profileName, setProfileName] = useState('Your Profile');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileRole, setProfileRole] = useState('');
  const [profilePhotoUri, setProfilePhotoUri] = useState<string | undefined>(
    undefined,
  );

  const {
    totalCoins,
    currentTier,
    nextTier,
    tierProgress,
    currentInTier,
    requiredForTier,
    completedTasksCount,
    habitsFollowedCount,
    openMilestoneModal,
    isProgressLoaded,
  } = useMilestones();

  const {
    wakeWordPhrase,
    setWakeWordPhrase,
    isWakeWordEnabled,
    setWakeWordEnabled,
    resetToDefaults,
  } = useVoiceWakeWord();

  const [selectedVoiceId, setSelectedVoiceId] = useState('af_bella');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(true);
  const [voiceRemindersEnabled, setVoiceRemindersEnabled] = useState(true);

  const { hasNotificationPermission, openNotificationSettings } = useReminders();

  const [cacheConfirmVisible, setCacheConfirmVisible] = useState(false);

  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isPreparingPreview, setIsPreparingPreview] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const previewRequestIdRef = useRef(0);

  // Sync profile data and voice settings whenever screen regains focus
  useFocusEffect(
    useCallback(() => {
      loadProfileData()
        .then(data => {
          setProfileName(data.name || 'Your Profile');
          setProfileEmail(data.email || '');
          setProfileBio(data.bio || '');
          setProfileRole(data.role || '');
          setProfilePhotoUri(data.photoUri);
        })
        .catch(() => {});

      VoiceSettingsService.getSettings().then(saved => {
        if (saved.selectedVoiceId) setSelectedVoiceId(saved.selectedVoiceId);
        if (saved.speechSpeed) setSpeechSpeed(saved.speechSpeed);
        if (saved.autoSpeakReplies !== undefined)
          setAutoSpeakReplies(saved.autoSpeakReplies);
        if (saved.voiceRemindersEnabled !== undefined)
          setVoiceRemindersEnabled(saved.voiceRemindersEnabled);
      });
    }, []),
  );

  const scrollY = useRef(new Animated.Value(0)).current;
  const isScrolledRef = useRef(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetY = event?.nativeEvent?.contentOffset?.y ?? 0;
        if (offsetY > 15 && !isScrolledRef.current) {
          isScrolledRef.current = true;
          setIsScrolled(true);
        } else if (offsetY <= 15 && isScrolledRef.current) {
          isScrolledRef.current = false;
          setIsScrolled(false);
        }
      },
    },
  );

  const waveAnim1 = useRef(new Animated.Value(0.3)).current;
  const waveAnim2 = useRef(new Animated.Value(0.7)).current;
  const waveAnim3 = useRef(new Animated.Value(0.4)).current;
  const waveAnim4 = useRef(new Animated.Value(0.9)).current;
  const waveAnim5 = useRef(new Animated.Value(0.5)).current;

  // Cleanup audio preview on unmount
  useEffect(() => {
    return () => {
      previewRequestIdRef.current += 1;
      AudioPlayerService.stop();
    };
  }, []);

  useEffect(() => {
    let animLoop: Animated.CompositeAnimation | null = null;
    if (isPlayingPreview) {
      animLoop = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(waveAnim1, {
              toValue: 1,
              duration: 350,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
            Animated.timing(waveAnim1, {
              toValue: 0.2,
              duration: 350,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(waveAnim2, {
              toValue: 0.2,
              duration: 280,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
            Animated.timing(waveAnim2, {
              toValue: 1,
              duration: 320,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(waveAnim3, {
              toValue: 0.9,
              duration: 400,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
            Animated.timing(waveAnim3, {
              toValue: 0.3,
              duration: 300,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(waveAnim4, {
              toValue: 0.3,
              duration: 250,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
            Animated.timing(waveAnim4, {
              toValue: 1,
              duration: 350,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(waveAnim5, {
              toValue: 0.8,
              duration: 380,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
            Animated.timing(waveAnim5, {
              toValue: 0.25,
              duration: 280,
              easing: Easing.ease,
              useNativeDriver: true,
            }),
          ]),
        ]),
      );
      animLoop.start();
    } else {
      waveAnim1.setValue(0.3);
      waveAnim2.setValue(0.7);
      waveAnim3.setValue(0.4);
      waveAnim4.setValue(0.9);
      waveAnim5.setValue(0.5);
    }

    return () => {
      if (animLoop) animLoop.stop();
    };
  }, [isPlayingPreview, waveAnim1, waveAnim2, waveAnim3, waveAnim4, waveAnim5]);

  const handleTogglePreview = async (voiceId: string) => {
    const requestId = ++previewRequestIdRef.current;

    if ((isPlayingPreview || isPreparingPreview) && playingVoiceId === voiceId) {
      await AudioPlayerService.stop();
      if (previewRequestIdRef.current !== requestId) return;
      setIsPlayingPreview(false);
      setIsPreparingPreview(false);
      setPlayingVoiceId(null);
      return;
    }

    const targetVoice = VOICES.find(v => v.id === voiceId) || VOICES[0];
    setPlayingVoiceId(voiceId);
    setIsPreparingPreview(true);
    setIsPlayingPreview(false);

    const ok = await AudioPlayerService.playWithCallbacks(
      {
        id: targetVoice.id,
        url: targetVoice.previewUrl,
        title: targetVoice.name,
        artist: 'Regius Voice',
      },
      {
        onStart: () => {
          if (previewRequestIdRef.current !== requestId) return;
          setIsPreparingPreview(false);
          setIsPlayingPreview(true);
          setPlayingVoiceId(voiceId);
        },
        onEnded: () => {
          if (previewRequestIdRef.current !== requestId) return;
          setIsPreparingPreview(false);
          setIsPlayingPreview(false);
          setPlayingVoiceId(null);
        },
        onError: () => {
          if (previewRequestIdRef.current !== requestId) return;
          setIsPreparingPreview(false);
          setIsPlayingPreview(false);
          setPlayingVoiceId(null);
        },
      },
    );

    if (!ok && previewRequestIdRef.current === requestId) {
      setIsPreparingPreview(false);
      setIsPlayingPreview(false);
      setPlayingVoiceId(null);
    }
  };

  const selectedVoice = VOICES.find(v => v.id === selectedVoiceId) || VOICES[0];

  const handleSelectVoice = (voice: VoiceOption) => {
    setSelectedVoiceId(voice.id);
    VoiceSettingsService.setSelectedVoice(voice.id);
    RegiusSpeechService.warmupVoice(voice.id).catch(() => {});
    Toast.show({
      type: 'success',
      text2: `Default voice set to ${voice.name} (${voice.tag})`,
    });
  };

  const handleChangeSpeechSpeed = (speed: number) => {
    setSpeechSpeed(speed);
    VoiceSettingsService.setSpeechSpeed(speed);
  };

  const handleToggleAutoSpeakReplies = (enabled: boolean) => {
    setAutoSpeakReplies(enabled);
    VoiceSettingsService.setAutoSpeakReplies(enabled);
  };

  const handleToggleWakeWord = (enabled: boolean) => {
    setWakeWordEnabled(enabled);
  };

  const handleSelectWakePreset = (phrase: string) => {
    setWakeWordPhrase(phrase);
    ReminderVoiceScriptService.invalidateCache();
  };

  const handleResetVoiceDefaults = async () => {
    await resetToDefaults();
    setSelectedVoiceId(DEFAULT_VOICE_SETTINGS.selectedVoiceId);
    setSpeechSpeed(DEFAULT_VOICE_SETTINGS.speechSpeed);
    setAutoSpeakReplies(DEFAULT_VOICE_SETTINGS.autoSpeakReplies);
    setVoiceRemindersEnabled(DEFAULT_VOICE_SETTINGS.voiceRemindersEnabled);
    ReminderVoiceScriptService.invalidateCache();
  };

  const handleToggleVoiceReminders = async (val: boolean) => {
    setVoiceRemindersEnabled(val);
    await VoiceSettingsService.saveSettings({ voiceRemindersEnabled: val });
  };

  const handleClearCache = async () => {
    await KokoroTTSService.clearCache();
    setCacheConfirmVisible(false);
    Toast.show({
      type: 'success',
      text2: 'Voice cache cleared. Saved preferences kept.',
    });
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: bgMain }]}>
      <StatusBar
        barStyle={
          isScrolled
            ? 'light-content'
            : isDarkMode
            ? 'light-content'
            : 'dark-content'
        }
        {...(Platform.OS === 'android'
          ? {
              backgroundColor: isScrolled
                ? accentDeep
                : bgMain,
              translucent: true,
            }
          : {})}
      />

      <SettingsBackgroundSvg />

      <SettingsHeader scrollY={scrollY} isScrolled={isScrolled} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop:
              insets.top + SETTINGS_HEADER_HEIGHT + ResponsivePixels.size10,
            paddingBottom: ResponsivePixels.size120 + insets.bottom,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <ProfileCard
          name={profileName}
          email={profileEmail}
          bio={profileBio}
          role={profileRole}
          photoUri={profilePhotoUri}
          selectedVoiceName={selectedVoice.name}
          onEditPress={() => navigation.navigate('ProfileScreen')}
          milestoneTier={currentTier}
          milestoneCoins={totalCoins}
          milestoneProgress={tierProgress}
          tasksDoneCount={completedTasksCount}
          habitsFollowedCount={habitsFollowedCount}
          onMilestonePress={openMilestoneModal}
        />

        <MilestoneSection
          currentTier={currentTier}
          nextTier={nextTier}
          totalCoins={totalCoins}
          tierProgress={tierProgress}
          currentInTier={currentInTier}
          requiredForTier={requiredForTier}
          isLoading={!isProgressLoaded}
          onOpenMilestoneJourney={openMilestoneModal}
        />

        <DefaultVoiceSection
          selectedVoice={selectedVoice}
          voices={VOICES}
          onSelectVoice={handleSelectVoice}
          onOpenVoiceStudio={() => navigation.navigate('VoiceStudioScreen')}
          isPlayingPreview={isPlayingPreview}
          isPreparingPreview={isPreparingPreview}
          playingVoiceId={playingVoiceId}
          onTogglePreview={handleTogglePreview}
          waveAnims={[waveAnim1, waveAnim2, waveAnim3, waveAnim4, waveAnim5]}
          speechSpeed={speechSpeed}
          onChangeSpeechSpeed={handleChangeSpeechSpeed}
          autoSpeakReplies={autoSpeakReplies}
          onToggleAutoSpeakReplies={handleToggleAutoSpeakReplies}
          onResetDefaults={handleResetVoiceDefaults}
        />

        <WakeWordSection
          wakeWordEnabled={isWakeWordEnabled}
          onToggleWakeWord={handleToggleWakeWord}
          wakeWordPhrase={wakeWordPhrase}
          onSelectPresetPhrase={handleSelectWakePreset}
          onResetDefaults={handleResetVoiceDefaults}
        />

        <AppearanceSection
          onOpenMilestones={openMilestoneModal}
          onOpenTheme={() => navigation.navigate('ThemeScreen')}
        />

        <AiWorkflowSection
          notificationsEnabled={hasNotificationPermission}
          onToggleNotifications={() => {
            openNotificationSettings().catch(() => {});
          }}
          voiceRemindersEnabled={voiceRemindersEnabled}
          onToggleVoiceReminders={handleToggleVoiceReminders}
        />

        <StorageSection
          onClearCachePress={() => setCacheConfirmVisible(true)}
        />

        <AccountSupportSection
          onHelpFaqPress={() => navigation.navigate('HelpFaqScreen')}
          onPrivacySecurityPress={() =>
            navigation.navigate('PrivacySecurityScreen')
          }
        />

        <SettingsFooter />
      </ScrollView>

      <ClearCacheModal
        visible={cacheConfirmVisible}
        onCancel={() => setCacheConfirmVisible(false)}
        onConfirm={handleClearCache}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: ResponsivePixels.size16,
  },
});

export default SettingsScreen;
