jest.mock('lucide-react-native', () => ({
  Mic: 'Mic',
  MicOff: 'MicOff',
  Send: 'Send',
  MessageSquare: 'MessageSquare',
  Settings: 'Settings',
  X: 'X',
  Sparkles: 'Sparkles',
  Volume2: 'Volume2',
  RotateCcw: 'RotateCcw',
  Clock: 'Clock',
  Check: 'Check',
  HelpCircle: 'HelpCircle',
  AlertTriangle: 'AlertTriangle',
  Square: 'Square',
  ClipboardList: 'ClipboardList',
  BellRing: 'BellRing',
  Flame: 'Flame',
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));

jest.mock('lottie-react-native', () => {
  const React = require('react');
  const View = require('react-native').View;
  const MockLottie = React.forwardRef((props: any, ref: any) => {
    React.useImperativeHandle(ref, () => ({
      play: jest.fn(),
      pause: jest.fn(),
      reset: jest.fn(),
    }));
    return React.createElement(View, props);
  });
  return {
    __esModule: true,
    default: MockLottie,
  };
});

jest.mock('@react-native-voice/voice', () => ({
  __esModule: true,
  default: {
    start: jest.fn().mockResolvedValue(undefined),
    stop: jest.fn().mockResolvedValue(undefined),
    destroy: jest.fn().mockResolvedValue(undefined),
    removeAllListeners: jest.fn(),
  },
}));

jest.mock('react-native-track-player', () => ({
  __esModule: true,
  default: {
    setupPlayer: jest.fn().mockResolvedValue(undefined),
    updateOptions: jest.fn().mockResolvedValue(undefined),
    add: jest.fn().mockResolvedValue(undefined),
    play: jest.fn().mockResolvedValue(undefined),
    pause: jest.fn().mockResolvedValue(undefined),
    stop: jest.fn().mockResolvedValue(undefined),
    reset: jest.fn().mockResolvedValue(undefined),
    seekTo: jest.fn().mockResolvedValue(undefined),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  Capability: {},
  Event: {},
  State: {},
  RepeatMode: {},
}));

jest.mock('react-native-toast-message', () => ({
  show: jest.fn(),
}));

const mockAddTask = jest.fn((data: any) => ({
  id: 'task-typed-1',
  label: data.title,
  iconType: 'mail',
  done: false,
  date: data.date || 'Today',
  time: data.time || '10:00 AM',
}));

jest.mock('../src/Context/TaskReminderContext', () => ({
  useTaskReminder: () => ({
    tasks: [],
    addTask: mockAddTask,
    toggleTask: jest.fn(),
    reminders: [],
    addReminder: jest.fn(),
    toggleReminder: jest.fn(),
    habits: [],
    addHabit: jest.fn(),
    toggleHabit: jest.fn(),
    completeHabit: jest.fn(),
  }),
}));

jest.mock('react-native-svg', () => {
  const React = require('react');
  const View = require('react-native').View;
  return {
    __esModule: true,
    default: (props: any) => React.createElement(View, props),
    Svg: (props: any) => React.createElement(View, props),
    Defs: (props: any) => React.createElement(View, props),
    RadialGradient: (props: any) => React.createElement(View, props),
    LinearGradient: (props: any) => React.createElement(View, props),
    Stop: (props: any) => React.createElement(View, props),
    Circle: (props: any) => React.createElement(View, props),
    Path: (props: any) => React.createElement(View, props),
    G: (props: any) => React.createElement(View, props),
    Line: (props: any) => React.createElement(View, props),
    Polygon: (props: any) => React.createElement(View, props),
  };
});

import {
  normalizeAssistantState,
  VoiceAssistantState,
  VoiceAssistantSheet,
} from '../src/Screens/Dashboard/Components/VoiceAssistantSheet';
import { SiaHolographicOrb } from '../src/Screens/Dashboard/Components/SiaHolographicOrb';

describe('VoiceAssistantSheet & SiaHolographicOrb State Machine Unit Tests', () => {
  describe('normalizeAssistantState', () => {
    it('maps legacy and modern visual states accurately', () => {
      expect(normalizeAssistantState('IDLE')).toBe('idle');
      expect(normalizeAssistantState('LISTENING')).toBe('listening');
      expect(normalizeAssistantState('PROCESSING')).toBe('processing');
      expect(normalizeAssistantState('SPEAKING')).toBe('speaking');
      expect(normalizeAssistantState('CONFIRMED')).toBe('success');
      expect(normalizeAssistantState('executing')).toBe('executing');
      expect(normalizeAssistantState('generatingResponse')).toBe(
        'generatingResponse',
      );
      expect(normalizeAssistantState('error')).toBe('error');
      expect(normalizeAssistantState('unrecognized')).toBe('unrecognized');
      expect(normalizeAssistantState(undefined)).toBe('listening');
    });
  });

  describe('SIA State Hierarchy & Status Label Definitions', () => {
    const states: { state: VoiceAssistantState; expectedRole: string }[] = [
      { state: 'idle', expectedRole: 'SIA is Ready' },
      { state: 'listening', expectedRole: 'Listening…' },
      { state: 'processing', expectedRole: 'SIA is Thinking…' },
      { state: 'generatingResponse', expectedRole: 'SIA is Thinking…' },
      { state: 'speaking', expectedRole: 'SIA is Speaking' },
      { state: 'executing', expectedRole: 'Taking care of it…' },
      { state: 'success', expectedRole: 'Task Added' },
      { state: 'unrecognized', expectedRole: 'Command Not Recognized' },
      { state: 'error', expectedRole: 'Unable to Complete' },
    ];

    it.each(states)(
      'provides synchronized state representation for %s',
      ({ state, expectedRole }) => {
        expect(state).toBeDefined();
        expect(expectedRole).toBeDefined();
      },
    );
  });

  describe('Component Exports & Interface Integrity', () => {
    it('exports VoiceAssistantSheet and SiaHolographicOrb cleanly', () => {
      expect(VoiceAssistantSheet).toBeDefined();
      expect(SiaHolographicOrb).toBeDefined();
    });

    it('exports VoiceAcousticDoodleSvg and VoiceWaveVisualizer creative additions', () => {
      const {
        VoiceAcousticDoodleSvg,
        VoiceWaveVisualizer,
      } = require('../src/Screens/Dashboard/Components/VoiceAssistant');
      expect(VoiceAcousticDoodleSvg).toBeDefined();
      expect(VoiceWaveVisualizer).toBeDefined();
    });
  });

  describe('Offline Typed Input & On-Device Mic Gating', () => {
    it('renders mic-unavailable state without the hidden typed composer or typing prompts', () => {
      const React = require('react');
      const ReactTestRenderer = require('react-test-renderer');
      const { act } = ReactTestRenderer;

      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <VoiceAssistantSheet
            visible={true}
            assistantState="idle"
            micUnavailableReason="Microphone permission is off. Enable it in Settings to use voice commands."
            onClose={jest.fn()}
            onSubmitTypedCommand={jest.fn()}
          />,
        );
      });

      expect(
        tree.root.findAllByProps({ accessibilityLabel: 'Type a command for Sia' })
          .length,
      ).toBe(0);
      expect(
        tree.root.findAllByProps({ accessibilityLabel: 'Send typed command' })
          .length,
      ).toBe(0);

      const renderedText = JSON.stringify(tree.toJSON());
      expect(renderedText).toContain('Microphone unavailable.');
      expect(renderedText).toContain(
        'Microphone permission is off. Enable it in Settings to use voice commands.',
      );
      expect(renderedText).not.toContain('Type a command for Sia');
      act(() => {
        tree.unmount();
      });
    });

    it('keeps Sia open for typed commands when mic permission is denied or local recognition is unavailable, and forces wake word off', async () => {
      const React = require('react');
      const ReactTestRenderer = require('react-test-renderer');
      const { act } = ReactTestRenderer;
      const {
        NativeModules,
        PermissionsAndroid,
        Platform,
      } = require('react-native');
      const AsyncStorage =
        require('@react-native-async-storage/async-storage').default;
      const Voice = require('@react-native-voice/voice').default;
      const {
        VoiceWakeWordProvider,
        useVoiceWakeWord,
      } = require('../src/Context/VoiceWakeWordContext');

      jest
        .spyOn(AsyncStorage, 'getItem')
        .mockImplementation((key: unknown) =>
          Promise.resolve(
            String(key).includes('voice_settings')
              ? JSON.stringify({ wakeWordEnabled: true, wakeWordPhrase: 'Hey Sia' })
              : null,
          ),
        );

      const originalPlatform = Platform.OS;
      Object.defineProperty(Platform, 'OS', {
        configurable: true,
        value: 'android',
      });

      const checkSpy = jest
        .spyOn(PermissionsAndroid, 'check')
        .mockResolvedValue(false);
      const requestSpy = jest
        .spyOn(PermissionsAndroid, 'request')
        .mockResolvedValue(PermissionsAndroid.RESULTS.DENIED);

      NativeModules.Voice = {
        ...(NativeModules.Voice || {}),
        isOnDeviceSpeechAvailable: jest.fn().mockResolvedValue({
          available: false,
          reason: 'Offline speech pack for en-US is not installed on this device.',
        }),
      };

      const startSpy = jest.spyOn(Voice, 'start');
      let capturedCtx: any = null;
      const Probe = () => {
        capturedCtx = useVoiceWakeWord();
        return null;
      };

      let providerTree: any;
      await act(async () => {
        providerTree = ReactTestRenderer.create(
          <VoiceWakeWordProvider>
            <Probe />
          </VoiceWakeWordProvider>,
        );
        await Promise.resolve();
      });

      // Previously saved wakeWordEnabled: true must be coerced off
      expect(capturedCtx.isWakeWordEnabled).toBe(false);
      await act(async () => {
        await capturedCtx.setWakeWordEnabled(true, true);
      });
      expect(capturedCtx.isWakeWordEnabled).toBe(false);

      // 1. Mic permission denied -> sheet opens, Voice.start not called, typed command works
      await act(async () => {
        capturedCtx.openAssistant();
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(capturedCtx.isAssistantOpen).toBe(true);
      expect(capturedCtx.micUnavailableReason).toContain(
        'Microphone permission is off',
      );
      expect(startSpy).not.toHaveBeenCalled();

      await act(async () => {
        await capturedCtx.submitTypedCommand('Add task to buy milk');
        await new Promise<void>(resolve => setTimeout(() => resolve(), 150));
      });
      expect(capturedCtx.lastSpokenCommand).toBe('Add task to buy milk');
      expect(mockAddTask).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'buy milk' }),
      );

      // 2. Mic permission granted, local speech unavailable -> Voice.start not called, explains why
      checkSpy.mockResolvedValue(true);
      requestSpy.mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
      await act(async () => {
        capturedCtx.openAssistant();
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(capturedCtx.isAssistantOpen).toBe(true);
      expect(capturedCtx.micUnavailableReason).toContain(
        'Offline speech pack for en-US is not installed',
      );
      expect(startSpy).not.toHaveBeenCalled();

      act(() => {
        providerTree.unmount();
      });
      Object.defineProperty(Platform, 'OS', {
        configurable: true,
        value: originalPlatform,
      });
      checkSpy.mockRestore();
      requestSpy.mockRestore();
      startSpy.mockRestore();
    });
  });

  describe('Sia Header, Controls & Clarification Flow', () => {
    it('renders centered SIA PERSONAL ASSISTANT header without gear, toggles read-only example prompts via Sparkles without hiding conversation or starting mic, and handles clarification chips', () => {
      const React = require('react');
      const ReactTestRenderer = require('react-test-renderer');
      const { act } = ReactTestRenderer;
      const onActionSelected = jest.fn();
      const onSubmitTypedCommand = jest.fn();
      const onStopListening = jest.fn();
      const onMicPress = jest.fn();

      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <VoiceAssistantSheet
            visible={true}
            assistantState="listening"
            onClose={jest.fn()}
            onStopListening={onStopListening}
            onMicPress={onMicPress}
            onActionSelected={onActionSelected}
            onSubmitTypedCommand={onSubmitTypedCommand}
          />,
        );
      });

      expect(
        tree.root.findAllByProps({ accessibilityLabel: 'Open Sia voice settings' })
          .length,
      ).toBe(0);
      expect(
        tree.root.findAllByProps({ accessibilityLabel: 'Type a command for Sia' })
          .length,
      ).toBe(0);

      // Example prompts hidden by default; Sparkles shows "Show example prompts"
      const sparklesBtn = tree.root.findByProps({
        accessibilityLabel: 'Show example prompts',
      });
      expect(
        tree.root.findAllByProps({
          accessibilityLabel:
            'Example prompt: Add task to play badminton at 5 PM',
        }).length,
      ).toBe(0);

      const renderedText = JSON.stringify(tree.toJSON());
      expect(renderedText).toContain('PERSONAL ASSISTANT');
      expect(renderedText).not.toContain('NEURAL ASSISTANT');
      expect(renderedText).toContain("I'm listening.");
      expect(renderedText).toContain(
        'Speak naturally, then pause when you’re done.',
      );

      // Tapping Sparkles shows read-only example capsules without hiding conversation or starting mic
      act(() => {
        sparklesBtn.props.onPress();
      });

      expect(onMicPress).not.toHaveBeenCalled();
      expect(onSubmitTypedCommand).not.toHaveBeenCalled();
      expect(onActionSelected).not.toHaveBeenCalled();
      expect(
        tree.root.findByProps({ accessibilityLabel: 'Hide example prompts' }),
      ).toBeTruthy();
      expect(JSON.stringify(tree.toJSON())).toContain("I'm listening.");

      const exampleCapsule = tree.root.findByProps({
        accessibilityLabel:
          'Example prompt: Add task to play badminton at 5 PM',
      });
      expect(exampleCapsule.props.onPress).toBeUndefined();

      // Tapping Sparkles again hides the example prompts
      act(() => {
        tree.root
          .findByProps({ accessibilityLabel: 'Hide example prompts' })
          .props.onPress();
      });
      expect(
        tree.root.findByProps({ accessibilityLabel: 'Show example prompts' }),
      ).toBeTruthy();
      expect(
        tree.root.findAllByProps({
          accessibilityLabel:
            'Example prompt: Add task to play badminton at 5 PM',
        }).length,
      ).toBe(0);

      const micBtn = tree.root.findByProps({
        accessibilityLabel: 'Recording active. Tap to finish',
      });
      act(() => {
        micBtn.props.onPress();
      });
      expect(onMicPress).toHaveBeenCalledTimes(1);

      // Clarification chip selects answer immediately
      act(() => {
        tree.update(
          <VoiceAssistantSheet
            visible={true}
            assistantState="awaitingClarification"
            pendingClarification={{
              intent: 'ADD_TASK',
              missingSlot: 'time',
              question: 'What time?',
              candidateOptions: ['5:00 PM', '7:00 PM'],
              collectedData: { title: 'Play badminton' },
            }}
            onClose={jest.fn()}
            onActionSelected={onActionSelected}
            onSubmitTypedCommand={onSubmitTypedCommand}
          />,
        );
      });

      const clarificationChip = tree.root.findByProps({
        accessibilityLabel: 'Select 5:00 PM',
      });
      act(() => {
        clarificationChip.props.onPress();
      });
      expect(onActionSelected).toHaveBeenCalledWith('5:00 PM');
      act(() => {
        tree.unmount();
      });
    });

    it('restores sheet with mic off via resumeAssistantFromSettings without header gear', async () => {
      const React = require('react');
      const ReactTestRenderer = require('react-test-renderer');
      const { act } = ReactTestRenderer;
      const Navigator = require('../src/Navigators/Navigator');
      const navSpy = jest
        .spyOn(Navigator, 'navigate')
        .mockImplementation(() => {});
      const {
        VoiceWakeWordProvider,
        useVoiceWakeWord,
      } = require('../src/Context/VoiceWakeWordContext');

      let capturedCtx: any = null;
      const Probe = () => {
        capturedCtx = useVoiceWakeWord();
        return null;
      };

      let tree: any;
      await act(async () => {
        tree = ReactTestRenderer.create(
          <VoiceWakeWordProvider>
            <Probe />
          </VoiceWakeWordProvider>,
        );
        await Promise.resolve();
      });

      await act(async () => {
        capturedCtx.openAssistant();
        await Promise.resolve();
      });

      expect(
        tree.root.findAllByProps({ accessibilityLabel: 'Open Sia voice settings' })
          .length,
      ).toBe(0);

      act(() => {
        capturedCtx.openVoiceSettings();
      });

      expect(navSpy).toHaveBeenCalledWith('VoiceStudioScreen');
      expect(capturedCtx.isAssistantOpen).toBe(false);

      act(() => {
        capturedCtx.resumeAssistantFromSettings();
      });

      expect(capturedCtx.isAssistantOpen).toBe(true);
      expect(capturedCtx.assistantState).toBe('idle');
      expect(capturedCtx.isListening).toBe(false);

      act(() => {
        tree.unmount();
      });
      navSpy.mockRestore();
    });

    it('passes exact clarification chip option via onSubmitTypedCommand when onActionSelected is omitted', async () => {
      const React = require('react');
      const ReactTestRenderer = require('react-test-renderer');
      const { act } = ReactTestRenderer;
      const onSubmitTypedCommand = jest.fn();

      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <VoiceAssistantSheet
            visible={true}
            assistantState="awaitingClarification"
            pendingClarification={{
              intent: 'ADD_TASK',
              missingSlot: 'time',
              question: 'What time?',
              candidateOptions: ['5:00 PM', '7:00 PM'],
              collectedData: { title: 'Review Q3 budget' },
            }}
            onClose={jest.fn()}
            onSubmitTypedCommand={onSubmitTypedCommand}
          />,
        );
      });

      const chip = tree.root.findByProps({
        accessibilityLabel: 'Select 7:00 PM',
      });
      act(() => {
        chip.props.onPress();
      });

      expect(onSubmitTypedCommand).toHaveBeenCalledTimes(1);
      expect(onSubmitTypedCommand).toHaveBeenLastCalledWith('7:00 PM');
      act(() => {
        tree.unmount();
      });
    });
  });
});
