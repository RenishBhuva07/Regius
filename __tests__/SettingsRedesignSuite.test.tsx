import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Vibration } from 'react-native';

jest.mock('../src/Assets/Images', () => ({
  SVGS: {
    RegiusAvatar: () => null,
  },
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    canGoBack: () => true,
    goBack: jest.fn(),
  }),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => false),
    navigate: jest.fn(),
  })),
}));

jest.mock('react-native-toast-message', () => ({
  show: jest.fn(),
}));

jest.mock('react-native-track-player', () => ({
  __esModule: true,
  default: {
    setupPlayer: jest.fn(),
    updateOptions: jest.fn(),
    add: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
    stop: jest.fn(),
    reset: jest.fn(),
    seekTo: jest.fn(),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  Capability: {},
  Event: {},
  State: {},
  RepeatMode: {},
}));

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
  };
});

import { ProBadge } from '../src/Common/ProBadge';
import { SettingsHeader } from '../src/Screens/Settings/Components/SettingsHeader';
import { ProfileCard } from '../src/Screens/Settings/Components/ProfileCard';
import { StorageSection } from '../src/Screens/Settings/Components/StorageSection';
import { AppearanceSection } from '../src/Screens/Settings/Components/AppearanceSection';
import { LanguageSection } from '../src/Screens/Settings/Components/LanguageSection';
import { LogoutConfirmModal } from '../src/Screens/Settings/Components/LogoutConfirmModal';
import { DefaultVoiceSection } from '../src/Screens/Settings/Components/DefaultVoiceSection';
import WakeWordSection from '../src/Screens/Settings/Components/WakeWordSection';
import { SettingsFooter } from '../src/Screens/Settings/Components/SettingsFooter';
import { AccountSupportSection } from '../src/Screens/Settings/Components/AccountSupportSection';
import { VOICES } from '../src/Screens/Settings/Components/types';
import { LanguageScreen } from '../src/Screens/Language';
import { HelpFaqScreen } from '../src/Screens/HelpFaq';
import { PrivacySecurityScreen } from '../src/Screens/PrivacySecurity';

describe('Settings Redesign & Fixes Suite', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Vibration, 'vibrate').mockImplementation(jest.fn());
  });

  describe('Universal ProBadge', () => {
    it('renders PRO label cleanly', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<ProBadge size="sm" />);
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('PRO');
    });

    it('handles onPress when supplied', () => {
      const onPressMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<ProBadge onPress={onPressMock} />);
      });
      const touchable = tree.root.findByProps({ accessibilityRole: 'button' });
      act(() => {
        touchable.props.onPress();
      });
      expect(onPressMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('SettingsHeader', () => {
    it('renders Settings without PRO badge or v2.4 Pro', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<SettingsHeader />);
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Settings');
      expect(str).not.toContain('PRO');
      expect(str).not.toContain('v2.4 Pro');
    });
  });

  describe('ProfileCard', () => {
    it('renders profile identity without PRO upsell or quotes', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <ProfileCard
            name="Alex Mercer"
            email="alex@regius.ai"
            bio="Lead Architect & Designer"
            role="Regius Pro Member"
            selectedVoiceName="Bella"
            onEditPress={jest.fn()}
          />,
        );
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Alex Mercer');
      expect(str).not.toContain('PRO');
      expect(str).toContain('Lead Architect & Designer');
      expect(str).not.toContain('&ldquo;');
      expect(str).not.toContain('&rdquo;');
    });
  });

  describe('StorageSection', () => {
    it('renders Clear Temporary Audio without cloud sync or hardcoded cache size', async () => {
      const onClearCacheMock = jest.fn();
      let tree: any;
      await act(async () => {
        tree = ReactTestRenderer.create(
          <StorageSection onClearCachePress={onClearCacheMock} />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Clear Temporary Audio');
      expect(str).not.toContain('Sync Now');
      expect(str).not.toContain('Cloud Backup');
      expect(str).not.toContain('14.8 MB');

      const clearBtn = tree.root.findByProps({
        accessibilityLabel: 'Clear Temporary Audio',
      });
      act(() => {
        clearBtn.props.onPress();
      });
      expect(onClearCacheMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('AppearanceSection', () => {
    it('renders Themes header action button and applied theme summary without App Language or Browse themes', () => {
      const onOpenThemeMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <AppearanceSection onOpenTheme={onOpenThemeMock} />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Appearance');
      expect(str).toContain('Explore Themes');
      expect(str).toContain('Warm Cream');
      expect(str).toContain('In Use');
      expect(str).not.toContain('Browse themes');
      expect(str).not.toContain('App Language');
      expect(str).not.toContain('View All & Colors');
      expect(str).not.toContain('Haptic Feedback');
      expect(str).not.toContain('Haptic Intensity');

      const themesBtn = tree.root.findByProps({
        accessibilityLabel: 'Explore Themes',
      });
      act(() => {
        themesBtn.props.onPress();
      });
      expect(onOpenThemeMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('LanguageSection', () => {
    it('renders dedicated Language section with tappable App Language row', () => {
      const onPressMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <LanguageSection currentLanguage="English" onPress={onPressMock} />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Language');
      expect(str).toContain('App Language');
      expect(str).toContain('English');

      const rowBtn = tree.root.findByProps({
        accessibilityLabel: 'App Language, English',
      });
      act(() => {
        rowBtn.props.onPress();
      });
      expect(onPressMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('DefaultVoiceSection', () => {
    it('renders round voice presets by name and never includes raw IDs', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <DefaultVoiceSection
            selectedVoice={VOICES[0]}
            voices={VOICES}
            onSelectVoice={jest.fn()}
            onOpenVoiceStudio={jest.fn()}
            isPlayingPreview={false}
            playingVoiceId={null}
            onTogglePreview={jest.fn()}
            waveAnims={[]}
            speechSpeed={1.0}
            onChangeSpeechSpeed={jest.fn()}
            autoSpeakReplies={true}
            onToggleAutoSpeakReplies={jest.fn()}
          />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Bella');
      expect(str).toContain('Nicole');
      expect(str).toContain('Adam');

      // Absolutely no raw IDs
      expect(str).not.toContain('af_bella');
      expect(str).not.toContain('am_adam');
      expect(str).not.toContain('af_nicole');

      // Speech speed removed
      expect(str).not.toContain('Speech Speed:');

      // Capability copy
      expect(str).toContain('Voice previews are available');
      expect(str).toContain('Spoken responses are currently unavailable');
      expect(str).not.toContain('Switch Voice Preset:');

      // Preview button
      const playBtn = tree.root.findByProps({
        accessibilityLabel: 'Preview Bella',
      });
      expect(playBtn).toBeTruthy();
    });

    it('triggers inside Restore Voice Defaults button when confirmed', () => {
      const { Alert } = require('react-native');
      const alertSpy = jest
        .spyOn(Alert, 'alert')
        .mockImplementation((_t: any, _m: any, buttons: any) => {
          const restoreBtn = buttons?.find((b: any) => b.text === 'Restore');
          restoreBtn?.onPress?.();
        });
      const onResetMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <DefaultVoiceSection
            selectedVoice={VOICES[0]}
            voices={VOICES}
            onSelectVoice={jest.fn()}
            onOpenVoiceStudio={jest.fn()}
            isPlayingPreview={false}
            playingVoiceId={null}
            onTogglePreview={jest.fn()}
            waveAnims={[]}
            autoSpeakReplies={true}
            onToggleAutoSpeakReplies={jest.fn()}
            onResetDefaults={onResetMock}
          />,
        );
      });

      const resetBtn = tree.root.findByProps({
        accessibilityLabel: 'Restore Voice Defaults',
      });
      act(() => {
        resetBtn.props.onPress();
      });
      expect(alertSpy).toHaveBeenCalledTimes(1);
      expect(onResetMock).toHaveBeenCalledTimes(1);
      alertSpy.mockRestore();
    });

    it('triggers Voice Studio HeaderActionButton navigation when pressed', () => {
      const onOpenVoiceStudioMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <DefaultVoiceSection
            selectedVoice={VOICES[0]}
            voices={VOICES}
            onSelectVoice={jest.fn()}
            onOpenVoiceStudio={onOpenVoiceStudioMock}
            isPlayingPreview={false}
            playingVoiceId={null}
            onTogglePreview={jest.fn()}
            waveAnims={[]}
            autoSpeakReplies={true}
            onToggleAutoSpeakReplies={jest.fn()}
          />,
        );
      });

      const voiceStudioBtn = tree.root.findByProps({
        accessibilityLabel: 'Open Voice Studio',
      });
      act(() => {
        voiceStudioBtn.props.onPress();
      });
      expect(onOpenVoiceStudioMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('WakeWordSection', () => {
    it('triggers Configure HeaderActionButton when pressed', () => {
      const onConfigureMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <WakeWordSection
            wakeWordEnabled={false}
            onToggleWakeWord={jest.fn()}
            wakeWordPhrase="Hey Sia"
            onConfigureWakeWord={onConfigureMock}
          />,
        );
      });

      const configBtn = tree.root.findByProps({
        accessibilityLabel: 'Configure wake word sensitivity',
      });
      act(() => {
        configBtn.props.onPress();
      });
      expect(onConfigureMock).toHaveBeenCalledTimes(1);
    });

    it('renders contained microphone threshold callout and triggers reset defaults', () => {
      const onConfigureMock = jest.fn();
      const onResetMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <WakeWordSection
            wakeWordEnabled={false}
            onToggleWakeWord={jest.fn()}
            wakeWordPhrase="Hey Sia"
            onConfigureWakeWord={onConfigureMock}
            onResetDefaults={onResetMock}
          />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain(
        'Tap to test acoustic microphone threshold & sensitivity',
      );
      expect(str).toContain('Reset Wake Word Defaults');

      const configBtn = tree.root.findByProps({
        accessibilityLabel:
          'Test acoustic microphone threshold and sensitivity',
      });
      act(() => {
        configBtn.props.onPress();
      });
      expect(onConfigureMock).toHaveBeenCalledTimes(1);

      const resetBtn = tree.root.findByProps({
        accessibilityLabel: 'Reset wake word defaults',
      });
      act(() => {
        resetBtn.props.onPress();
      });
      expect(onResetMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('SettingsFooter', () => {
    it('renders prominent Regius brand title and signoff matching other screen typography', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<SettingsFooter />);
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Regius');
      expect(str).toContain('Crafted');
      expect(str).toContain('with AI & Precision');
      expect(str).toContain('Ahmedabad, India');
      expect(str).toContain('Version 1.0');
      expect(str).not.toContain('Production');
    });
  });

  describe('AccountSupportSection Navigation', () => {
    it('triggers onHelpFaqPress and onPrivacySecurityPress when provided', () => {
      const onHelpMock = jest.fn();
      const onPrivacyMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <AccountSupportSection
            profileEmail="alex@regius.ai"
            onSignOutPress={jest.fn()}
            onHelpFaqPress={onHelpMock}
            onPrivacySecurityPress={onPrivacyMock}
          />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Help Center');
      expect(str).toContain('Privacy & Your Data');
      expect(str).toContain('Privacy Policy');
      expect(str).toContain('Share Feedback');
      expect(str).not.toContain('Log out');
      expect(str).not.toContain('Subscription & Plans');
      expect(str).not.toContain('Sign Out of Regius');
    });

    it('renders Sign Out row only when authenticated and triggers confirmation modal', () => {
      const onSignOutMock = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <AccountSupportSection
            isAuthenticated={true}
            onSignOutPress={onSignOutMock}
          />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Sign Out');

      const logoutBtn = tree.root.findByProps({
        accessibilityLabel: 'Sign Out',
      });
      act(() => {
        logoutBtn.props.onPress();
      });
      expect(onSignOutMock).toHaveBeenCalledTimes(1);
    });

    it('renders LogoutConfirmModal with local-data reassurance and Cancel/Log out actions', () => {
      const onCancel = jest.fn();
      const onConfirm = jest.fn();
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <LogoutConfirmModal
            visible={true}
            onCancel={onCancel}
            onConfirm={onConfirm}
          />,
        );
      });

      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Log out?');
      expect(str).toContain('locally saved data stay on this device');
      expect(str).toContain('Cancel');
      expect(str).toContain('Log out');
    });
  });

  describe('New Dedicated Settings Screens', () => {
    it('renders LanguageScreen with curated locales', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<LanguageScreen />);
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('App Language');
      expect(str).toContain('English (US)');
      expect(str).toContain('Español');
    });

    it('renders HelpFaqScreen with offline-accurate FAQs', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<HelpFaqScreen />);
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Help Center');
      expect(str).toContain('How do I use the Sia assistant?');
      expect(str).toContain('Regius Offline Support');
      expect(str).not.toContain('256-bit AES');
      expect(str).not.toContain('Kokoro-82M');
    });

    it('renders PrivacySecurityScreen with factual local-storage copy and no fake controls', () => {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<PrivacySecurityScreen />);
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain('Privacy & Local Data');
      expect(str).toContain('Stored Locally on Your Device');
      expect(str).toContain('Clear Voice Cache');
      expect(str).toContain('Privacy Policy');
      expect(str).not.toContain('AES-256 Bit');
      expect(str).not.toContain('Zero-Knowledge');
      expect(str).not.toContain('Export Workspace Archive');
      expect(str).not.toContain('Delete Account');
      expect(str).not.toContain('Encrypted Cloud Backup');
    });

    it('opens the hosted Privacy Policy URL and shows a fallback message on failure', async () => {
      const { Linking } = require('react-native');
      const Toast = require('react-native-toast-message');
      const openSpy = jest
        .spyOn(Linking, 'openURL')
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error('No browser'));
      const toastSpy = jest.spyOn(Toast, 'show');

      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(<PrivacySecurityScreen />);
      });

      const linkBtn = tree.root.findByProps({
        accessibilityLabel: 'Open Privacy Policy',
      });

      await act(async () => {
        linkBtn.props.onPress();
      });
      expect(openSpy).toHaveBeenCalledWith(
        'https://www.renishpatel.in/regius/privacy',
      );

      await act(async () => {
        linkBtn.props.onPress();
      });
      expect(toastSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'info',
          text1: 'Privacy Policy',
          text2: 'https://www.renishpatel.in/regius/privacy',
        }),
      );

      openSpy.mockRestore();
      toastSpy.mockRestore();
    });
  });
});
