import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Vibration } from 'react-native';

jest.mock('@react-native-voice/voice', () => ({
  __esModule: true,
  default: {
    start: jest.fn(),
    stop: jest.fn(),
    destroy: jest.fn(),
    removeAllListeners: jest.fn(),
    isAvailable: jest.fn().mockResolvedValue(true),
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

import {
  VOICE_AVATAR_ASSETS,
  getVoiceAvatarSource,
} from '../src/Assets/Avatars';
import {
  VOICE_VISUAL_THEMES,
  getVoiceVisualTheme,
} from '../src/Screens/Settings/VoiceStudio/voiceThemes';
import { VOICES } from '../src/Screens/Settings/Components/types';
import { VoiceSettingsService } from '../src/Services/VoiceSettingsService';
import {
  AudioPlayerService,
  AudioPlaybackCallbacks,
} from '../src/Services/AudioPlayerService';
import { VoiceStudioScreen } from '../src/Screens/Settings/VoiceStudioScreen';

describe('Voice Studio Redesign', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Vibration, 'vibrate').mockImplementation(jest.fn());
    jest.spyOn(VoiceSettingsService, 'getSettings').mockResolvedValue({
      selectedVoiceId: 'bf_emma',
      speechSpeed: 1.0,
      autoSpeakReplies: true,
      wakeWordEnabled: false,
      wakeWordPhrase: 'Hey Sia',
      voiceRemindersEnabled: true,
    });
    jest
      .spyOn(VoiceSettingsService, 'setSelectedVoice')
      .mockResolvedValue(undefined);
    jest
      .spyOn(AudioPlayerService, 'playWithCallbacks')
      .mockResolvedValue(true);
    jest.spyOn(AudioPlayerService, 'stop').mockResolvedValue(undefined);
  });

  it('maps all seven canonical voice IDs to portrait assets and visual themes', () => {
    const expectedIds = [
      'af_bella',
      'af_nicole',
      'am_adam',
      'am_michael',
      'bf_emma',
      'bm_george',
      'af_heart',
    ];
    expect(Object.keys(VOICE_AVATAR_ASSETS).sort()).toEqual(
      expectedIds.sort(),
    );
    expect(Object.keys(VOICE_VISUAL_THEMES).sort()).toEqual(
      expectedIds.sort(),
    );
    expectedIds.forEach(id => {
      expect(getVoiceAvatarSource(id)).toBeTruthy();
      expect(getVoiceVisualTheme(id).primaryAccent).toBeTruthy();
    });
    expect(VOICES).toHaveLength(7);
  });

  it('renders Voice Studio without Kokoro branding and hydrates saved voice in hero', async () => {
    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(<VoiceStudioScreen />);
      await Promise.resolve();
    });

    const serialized = JSON.stringify(tree.toJSON());
    expect(serialized.toLowerCase()).not.toContain('kokoro');
    expect(serialized).toContain('Voice Studio');
    expect(serialized).toContain('Choose how your assistant sounds');
    expect(serialized).toContain('VOICE CATALOG');
    expect(serialized).toContain('PLAYBACK SETTINGS');
    expect(serialized).toContain('VOICE PLAYGROUND');
    expect(serialized).toContain('Play sample');
    expect(serialized).toContain('Preview voice');

    const emmaCard = tree.root.findByProps({
      accessibilityLabel: 'Emma, Serene & Articulate, British',
    });
    expect(emmaCard.props.accessibilityState).toEqual({
      selected: true,
    });
    expect(serialized).not.toContain('"Select"');
  });

  it('shows Preparing before onStart, Speaking after onStart, and ignores stale callbacks', async () => {
    let capturedCallbacks: AudioPlaybackCallbacks | undefined;
    let firstCallbacks: AudioPlaybackCallbacks | undefined;
    let callCount = 0;

    jest
      .spyOn(AudioPlayerService, 'playWithCallbacks')
      .mockImplementation(async (_track, callbacks) => {
        callCount += 1;
        if (callCount === 1) {
          firstCallbacks = callbacks;
        }
        capturedCallbacks = callbacks;
        return true;
      });

    let tree: any;
    await act(async () => {
      tree = ReactTestRenderer.create(<VoiceStudioScreen />);
      await Promise.resolve();
    });

    // Tap hero preview for Emma
    const heroPreviewBtn = tree.root.findAllByProps({
      accessibilityLabel: 'Preview Emma',
    })[0];
    await act(async () => {
      heroPreviewBtn.props.onPress();
    });

    // Preparing state: button shows Preparing…, Speaking is NOT shown yet
    let serialized = JSON.stringify(tree.toJSON());
    expect(serialized).toContain('Preparing…');
    expect(serialized).not.toContain('Speaking');

    // Confirm playback started
    await act(async () => {
      capturedCallbacks?.onStart?.();
    });

    serialized = JSON.stringify(tree.toJSON());
    expect(serialized).toContain('Stop preview');
    expect(serialized).toContain('Speaking');

    // Switch to Bella preview without selecting Bella
    const previewBellaBtn = tree.root.findByProps({
      accessibilityLabel: 'Preview Bella',
    });
    await act(async () => {
      previewBellaBtn.props.onPress();
    });

    // Old request's onEnded must NOT clear Bella's preparing/playing state
    await act(async () => {
      firstCallbacks?.onEnded?.();
    });
    expect(
      tree.root.findByProps({ accessibilityLabel: 'Preview Bella' }).props
        .accessibilityState.busy,
    ).toBe(true);

    // Bella starts playing; hero remains Emma (not speaking)
    await act(async () => {
      capturedCallbacks?.onStart?.();
    });
    serialized = JSON.stringify(tree.toJSON());
    expect(serialized).not.toContain('"Speaking"');
    expect(
      tree.root.findByProps({
        accessibilityLabel: 'Emma, Serene & Articulate, British',
      }).props.accessibilityState,
    ).toEqual({ selected: true });

    // Tapping Bella's card body updates hero and persists without starting audio
    const bellaCard = tree.root.findByProps({
      accessibilityLabel: 'Bella, Gentle & Clear, American',
    });
    await act(async () => {
      bellaCard.props.onPress();
    });
    expect(VoiceSettingsService.setSelectedVoice).toHaveBeenCalledWith(
      'af_bella',
    );
    expect(
      tree.root.findByProps({
        accessibilityLabel: 'Bella, Gentle & Clear, American',
      }).props.accessibilityState,
    ).toEqual({ selected: true });
  });
});
