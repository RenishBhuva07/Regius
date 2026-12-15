import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

jest.mock('../src/Assets/Images', () => ({
  SVGS: {
    RegiusAvatar: () => null,
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('@react-native-voice/voice', () => ({
  __esModule: true,
  default: {
    start: jest.fn(),
    stop: jest.fn(),
    destroy: jest.fn(),
    removeAllListeners: jest.fn(),
    isAvailable: jest.fn().mockResolvedValue(false),
  },
}));

jest.mock('react-native-track-player', () => ({
  __esModule: true,
  default: {
    setupPlayer: jest.fn(),
    updateOptions: jest.fn(),
    add: jest.fn(),
    play: jest.fn(),
    stop: jest.fn(),
    reset: jest.fn(),
  },
  Capability: { Play: 1, Pause: 2, Stop: 3 },
  Event: { PlaybackState: 'playback-state', PlaybackError: 'playback-error' },
  State: { Playing: 'playing', Stopped: 'stopped', Paused: 'paused' },
}));
import {
  DefaultVoiceSection,
  VOICES,
  SettingsHeader,
  ProfileCard,
  MilestoneSection,
  AiWorkflowSection,
  StorageSection,
  AccountSupportSection,
  SettingsFooter,
} from '../src/Screens/Settings/Components';
import {
  MILESTONE_START,
  MILESTONE_TIERS,
} from '../src/Services/Milestone/MilestoneService';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    canGoBack: () => true,
    goBack: jest.fn(),
    navigate: jest.fn(),
  }),
}));

describe('Settings Experience & Product Personality Upgrade', () => {
  it('renders SettingsHeader with exact approved subtitle and wrapping', () => {
    let tree: any;
    act(() => {
      tree = ReactTestRenderer.create(<SettingsHeader />);
    });
    const str = JSON.stringify(tree.toJSON());
    expect(str).toContain('Settings');
    expect(str).toContain('Regius Preferences & AI Assistant Configurations');
  });

  it('renders ProfileCard with original 4px white border, View action, and aligned 3-column stats', () => {
    const onViewProfile = jest.fn();
    let tree: any;
    act(() => {
      tree = ReactTestRenderer.create(
        <ProfileCard
          name=""
          email=""
          bio=""
          role=""
          selectedVoiceName="Bella"
          onEditPress={onViewProfile}
          milestoneTier={MILESTONE_START}
          tasksDoneCount={0}
        />,
      );
    });
    const str = JSON.stringify(tree.toJSON());
    expect(str).toContain('Your Profile');
    expect(str).toContain('Good things begin with you.');
    expect(str).toContain('Tasks Completed');
    expect(str).toContain('Current Milestone');
    expect(str).toContain('Regius Explorer');
    expect(str).toContain('Your Voice');
    expect(str).toContain('Bella');
    expect(str).toContain('"borderWidth":4');
    expect(str).not.toContain('0 Coins');

    const viewBtn = tree.root.findByProps({
      accessibilityLabel: 'View profile',
    });
    act(() => {
      viewBtn.props.onPress();
    });
    expect(onViewProfile).toHaveBeenCalledTimes(1);
  });

  it('renders ProfileCard cleanly with longer milestone titles (Momentum Builder, Productive Master, Regius Champion)', () => {
    for (const tier of [MILESTONE_TIERS[2], MILESTONE_TIERS[3], MILESTONE_TIERS[5]]) {
      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <ProfileCard
            name="Alex"
            email=""
            bio=""
            role=""
            selectedVoiceName="Bella"
            onEditPress={jest.fn()}
            milestoneTier={tier}
            tasksDoneCount={25}
          />,
        );
      });
      const str = JSON.stringify(tree.toJSON());
      expect(str).toContain(tier.title);
      expect(str).toContain('Current Milestone');
    }
  });

  it('renders MilestoneSection Constellation Journey with locked crown for new user and unlocked crown at summit', () => {
    let lockedTree: any;
    act(() => {
      lockedTree = ReactTestRenderer.create(
        <MilestoneSection
          currentTier={MILESTONE_START}
          nextTier={MILESTONE_TIERS[0]}
          totalCoins={0}
          tierProgress={0}
          currentInTier={0}
          requiredForTier={25}
          completedTasksCount={0}
          onOpenMilestoneJourney={jest.fn()}
        />,
      );
    });
    const lockedStr = JSON.stringify(lockedTree.toJSON());
    expect(lockedStr).toContain('Your Journey');
    expect(lockedStr).toContain('YOUR JOURNEY · CHAPTER 01');
    expect(lockedStr).toContain('Regius Explorer');
    expect(lockedStr).toContain('Your journey starts here.');
    expect(lockedStr).toContain('0 Regius Coins');
    expect(lockedStr).toContain('Focus Seeker');
    expect(lockedStr).toContain('25 coins to unlock');
    expect(lockedStr).toContain('0 of 25 coins');
    expect(lockedStr).toContain('Start + 7 levels');
    expect(lockedStr).toContain('Explore Your Journey');
    // Official Regius crown silhouette present in locked state
    expect(lockedStr).toContain(
      'M -11 -4 L -5.5 0.5 L 0 -9.5 L 5.5 0.5 L 11 -4 L 11.5 8 Q 0 7 -11.5 8 Z',
    );
    expect(lockedStr).toContain('"fillOpacity":0.24');

    let summitTree: any;
    act(() => {
      summitTree = ReactTestRenderer.create(
        <MilestoneSection
          currentTier={MILESTONE_TIERS[6]}
          nextTier={null}
          totalCoins={2450}
          tierProgress={1}
          currentInTier={250}
          requiredForTier={0}
          completedTasksCount={100}
          onOpenMilestoneJourney={jest.fn()}
        />,
      );
    });
    const summitStr = JSON.stringify(summitTree.toJSON());
    expect(summitStr).toContain('Regius Legend');
    expect(summitStr).toContain('Final Regius crown unlocked');
    expect(summitStr).toContain('"fillOpacity":0.98');
  });

  it('renders AiWorkflowSection with interactive switches and separate unavailability messages', () => {
    const onToggleNotifications = jest.fn();
    const onToggleVoiceReminders = jest.fn();
    let tree: any;
    act(() => {
      tree = ReactTestRenderer.create(
        <AiWorkflowSection
          notificationsEnabled={false}
          onToggleNotifications={onToggleNotifications}
          voiceRemindersEnabled={true}
          onToggleVoiceReminders={onToggleVoiceReminders}
          speechAvailable={false}
        />,
      );
    });
    const str = JSON.stringify(tree.toJSON());
    expect(str).toContain('Reminders & Notifications');
    expect(str).toContain('Notifications');
    expect(str).toContain('Receive alerts for your reminders.');
    expect(str).toContain('System notifications are off · Open System Settings');
    expect(str).toContain('Spoken Reminders');
    expect(str).toContain('Hear your reminders aloud.');
    expect(str).toContain(
      'Spoken reminders are currently unavailable on this device.',
    );

    const notifSwitch = tree.root.findByProps({
      accessibilityLabel: 'Notifications',
    });
    expect(notifSwitch.props.disabled).not.toBe(true);
    act(() => {
      notifSwitch.props.onValueChange(true);
    });
    expect(onToggleNotifications).toHaveBeenCalledWith(true);

    const spokenSwitch = tree.root.findByProps({
      accessibilityLabel: 'Spoken Reminders',
    });
    expect(spokenSwitch.props.disabled).not.toBe(true);
    act(() => {
      spokenSwitch.props.onValueChange(false);
    });
    expect(onToggleVoiceReminders).toHaveBeenCalledWith(false);
  });

  it('keeps Spoken Responses switch interactive when on-device speech is unavailable', () => {
    const onToggleAutoSpeak = jest.fn();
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
          onToggleAutoSpeakReplies={onToggleAutoSpeak}
        />,
      );
    });
    const str = JSON.stringify(tree.toJSON());
    expect(str).toContain('Spoken Responses');
    expect(str).toContain("Hear your assistant's responses aloud.");
    const spokenSwitch = tree.root.findByProps({
      accessibilityLabel: 'Spoken Responses',
    });
    expect(spokenSwitch.props.disabled).not.toBe(true);
    act(() => {
      spokenSwitch.props.onValueChange(false);
    });
    expect(onToggleAutoSpeak).toHaveBeenCalledWith(false);
  });

  it('renders StorageSection empty state when cacheEntryCount is 0', () => {
    let tree: any;
    act(() => {
      tree = ReactTestRenderer.create(
        <StorageSection cacheEntryCount={0} onClearCachePress={jest.fn()} />,
      );
    });
    const str = JSON.stringify(tree.toJSON());
    expect(str).toContain('Storage & Data');
    expect(str).toContain('Clear Temporary Audio');
    expect(str).toContain('No temporary audio stored');
  });

  it('renders AccountSupportSection as Help & Privacy with About Regius and Share Feedback', () => {
    let tree: any;
    act(() => {
      tree = ReactTestRenderer.create(
        <AccountSupportSection
          onHelpFaqPress={jest.fn()}
          onPrivacySecurityPress={jest.fn()}
          onAboutPress={jest.fn()}
        />,
      );
    });
    const str = JSON.stringify(tree.toJSON());
    expect(str).toContain('Help & Privacy');
    expect(str).toContain('Help Center');
    expect(str).toContain('Privacy & Your Data');
    expect(str).toContain('Privacy Policy');
    expect(str).toContain('Share Feedback');
    expect(str).toContain('About Regius');
  });

  it('renders restored SettingsFooter with recessed slogan, crown, and native version without Production label', () => {
    let tree: any;
    act(() => {
      tree = ReactTestRenderer.create(<SettingsFooter />);
    });
    const str = JSON.stringify(tree.toJSON());
    expect(str).toContain('Regius');
    expect(str).toContain('with AI & Precision');
    expect(str).toContain('in Ahmedabad, India');
    expect(str).toContain('Version 1.0');
    expect(str).not.toContain('Production');
  });
});
