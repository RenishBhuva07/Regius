import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  AppState,
  AppStateStatus,
  Vibration,
  Platform,
  PermissionsAndroid,
  NativeModules,
} from 'react-native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Voice, {
  SpeechResultsEvent,
  SpeechErrorEvent,
  SpeechRecognizedEvent,
} from '@react-native-voice/voice';
import { VoiceSettingsService } from '../Services/VoiceSettingsService';
import { RegiusSpeechService } from '../Services/RegiusSpeechService';
import { AudioPlayerService } from '../Services/AudioPlayerService';
import { AudioSessionCoordinator } from '../Services/AudioSessionCoordinator';
import { navigate } from '../Navigators/Navigator';
import VoiceAssistantSheet, {
  VoiceAssistantState,
} from '../Screens/Dashboard/Components/VoiceAssistantSheet';
import { useTaskReminder } from './TaskReminderContext';
import { AuthContext } from './AuthContext';
import { VoiceStateMachine } from '../Services/Voice/VoiceStateMachine';
import {
  VoiceCommandService,
  PendingClarification,
  ExecutionResult,
} from '../Services/Voice/VoiceCommandService';
import { VoiceSessionConfig } from '../Services/Voice/VoiceSessionConfig';
import {
  WakeWordPreset,
  WakeWordValidationResult,
  WakeWordTestResult,
  SUPPORTED_WAKE_WORD_PRESETS,
  DEFAULT_WAKE_WORD_PRESET,
  WakeWordService,
  detectWakeWordInTranscript,
  isWakeWordOnly,
  validateWakePhrase,
  testWakeWordRecognition,
} from '../Services/WakeWord/WakeWordService';
import {
  setActiveWakePhrase,
  extractNameFromPhrase,
} from '../Services/WakeWord/WakeWordDetectionEngine';

const devLog = (...args: any[]): void => {
  if (__DEV__) {
    console.log(...args);
  }
};

export interface VoiceWakeWordContextType {
  assistantName: string;
  isWakeWordEnabled: boolean;
  setWakeWordEnabled: (enabled: boolean, silent?: boolean) => Promise<void>;
  wakeWordPhrase: string;
  setWakeWordPhrase: (phrase: string) => Promise<boolean>;
  supportedWakeWords: WakeWordPreset[];
  validateWakeWord: (phrase: string) => WakeWordValidationResult;
  testWakeWordRecognition: (
    transcript: string,
    phrase?: string,
  ) => WakeWordTestResult;
  isListening: boolean;
  isAssistantOpen: boolean;
  assistantState: VoiceAssistantState;
  greetingText: string | null;
  activeVoiceName: string | null;
  lastSpokenCommand: string | null;
  liveTranscript: string | null;
  confirmedActionTitle: string | null;
  confirmedActionBody: string | null;
  resultSummary: string | null;
  spokenResponseText: string | null;
  errorMessage: string | null;
  micUnavailableReason: string | null;
  speechFailed: boolean;
  openAssistant: (initialCommand?: string) => void;
  closeAssistant: () => void;
  openVoiceSettings: () => void;
  resumeAssistantFromSettings: () => void;
  submitTypedCommand: (command: string) => Promise<void>;
  triggerWakeWord: () => void;
  retryConfirmationSpeech: () => Promise<void>;
  resetToDefaults: () => Promise<void>;
  startWakeWordListening: () => Promise<void>;
}

const VoiceWakeWordContext = createContext<
  VoiceWakeWordContextType | undefined
>(undefined);

export const VoiceWakeWordProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
const MIC_PERMISSION_DENIED_KEY = '@regius_mic_permission_denied_v1';
  const stateMachineRef = useRef(new VoiceStateMachine('idle'));
  const [assistantState, setAssistantState] =
    useState<VoiceAssistantState>('idle');

  const [isWakeWordEnabled, setIsWakeWordEnabledState] = useState(false);
  const [wakeWordPhrase, setWakeWordPhraseState] = useState<string>(
    DEFAULT_WAKE_WORD_PRESET.phrase,
  );
  const assistantName = useMemo(() => {
    return (
      extractNameFromPhrase(wakeWordPhrase) ||
      DEFAULT_WAKE_WORD_PRESET.name ||
      'Regius'
    );
  }, [wakeWordPhrase]);
  const [isListening, setIsListening] = useState(false);

  const [lastSpokenCommand, setLastSpokenCommand] = useState<string | null>(
    null,
  );
  const [liveTranscript, setLiveTranscript] = useState<string | null>(null);
  const [confirmedActionTitle, setConfirmedActionTitle] = useState<
    string | null
  >(null);
  const [confirmedActionBody, setConfirmedActionBody] = useState<string | null>(
    null,
  );
  const [resultSummary, setResultSummary] = useState<string | null>(null);
  const [spokenResponseText, setSpokenResponseText] = useState<string | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [micUnavailableReason, setMicUnavailableReason] = useState<
    string | null
  >(null);
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
  const [typedDraft, setTypedDraft] = useState<string>('');
  const shouldReopenAfterSettingsRef = useRef<boolean>(false);
  const [speechFailed, setSpeechFailed] = useState<boolean>(false);
  const [currentGreeting, setCurrentGreeting] = useState<string | null>(null);
  const [activeVoiceName, setActiveVoiceName] = useState<string | null>(null);

  const pendingClarificationRef = useRef<PendingClarification | null>(null);
  const [pendingClarification, setPendingClarification] =
    useState<PendingClarification | null>(null);
  const lastExecutedResultRef = useRef<ExecutionResult | null>(null);

  const appState = useRef(AppState.currentState);
  const isListeningRef = useRef(false);
  const assistantStateRef = useRef<VoiceAssistantState>('idle');
  assistantStateRef.current = assistantState;

  const currentInteractionIdRef = useRef<string>('');

  const isWakeWordEnabledRef = useRef(isWakeWordEnabled);
  isWakeWordEnabledRef.current = isWakeWordEnabled;

  const wakeWordPhraseRef = useRef(wakeWordPhrase);
  wakeWordPhraseRef.current = wakeWordPhrase;

  const isStartingRef = useRef(false);
  const micPermissionDeniedRef = useRef(false);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commandListeningRestartTimerRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loopTransitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const maxUtteranceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const inactivityPromptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const inactivityCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const idleFlushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasPromptedInactivityRef = useRef<boolean>(false);
  const closeAssistantRef = useRef<() => void>(() => {});
  const hasLoggedWakeWordListeningRef = useRef<boolean>(false);

  // Full Utterance Capture & Session Accumulator
  const accumulatedTranscriptRef = useRef<string>('');
  const isFinalizingRef = useRef<boolean>(false);
  const finalizeUtteranceRef = useRef<(forcedText?: string) => Promise<void>>(
    () => Promise.resolve(),
  );

  const liveTranscriptRef = useRef<string | null>(null);
  liveTranscriptRef.current = liveTranscript;

  const startWakeWordEngineRef = useRef<
    (forceRestart?: boolean, promptIfNeeded?: boolean) => Promise<boolean>
  >(() => Promise.resolve(false));
  const startCommandListeningSessionRef = useRef<
    (promptIfNeeded?: boolean) => Promise<void>
  >(() => Promise.resolve());
  const triggerWakeWordRef = useRef<() => Promise<void>>(() =>
    Promise.resolve(),
  );
  const processAndExecuteCommandRef = useRef<
    (
      cmd: string,
      expectedSessionId?: string,
      inputSource?: 'voice' | 'typed',
    ) => Promise<void>
  >(() => Promise.resolve());
  const scheduleWakeWordRestartRef = useRef<(delay?: number) => void>(() => {});
  const stopVoiceEngineRef = useRef<() => Promise<void>>(() =>
    Promise.resolve(),
  );

  const taskReminderContext = useTaskReminder();
  const { isAuthenticated } = useContext(AuthContext);

  // Keep state machine synced with React state
  useEffect(() => {
    const unsubscribe = stateMachineRef.current.subscribe(nextState => {
      setAssistantState(nextState);
      assistantStateRef.current = nextState;
      AudioSessionCoordinator.setSiaBusy(nextState !== 'idle');
      if (nextState === 'idle') {
        AudioSessionCoordinator.release('sia');
      }
      if (nextState !== 'idle') {
        hasLoggedWakeWordListeningRef.current = false;
      }
    });
    return unsubscribe;
  }, []);

  const transitionState = useCallback(
    (nextState: VoiceAssistantState, sessionId?: string): boolean => {
      return stateMachineRef.current.transitionTo(nextState, sessionId);
    },
    [],
  );

  const hasMicPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      );
      if (granted && micPermissionDeniedRef.current) {
        micPermissionDeniedRef.current = false;
        AsyncStorage.removeItem(MIC_PERMISSION_DENIED_KEY).catch(() => {});
      }
      return granted;
    } catch {
      return false;
    }
  }, []);

  // Request Android runtime microphone permission if needed
  const requestMicPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
      const alreadyGranted = await hasMicPermission();
      if (alreadyGranted) {
        return true;
      }

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message: `Regius needs microphone access for hands-free "${wakeWordPhraseRef.current}" wake word detection and conversational commands.`,
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        },
      );
      const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
      if (isGranted) {
        micPermissionDeniedRef.current = false;
        AsyncStorage.removeItem(MIC_PERMISSION_DENIED_KEY).catch(() => {});
      } else {
        micPermissionDeniedRef.current = true;
        AsyncStorage.setItem(MIC_PERMISSION_DENIED_KEY, 'true').catch(() => {});
      }
      return isGranted;
    } catch (err) {
      console.warn('[VoiceWakeWord] Error requesting mic permission:', err);
      return false;
    }
  }, [hasMicPermission]);

  const clearInactivityTimers = useCallback(() => {
    if (idleFlushTimerRef.current) {
      clearTimeout(idleFlushTimerRef.current);
      idleFlushTimerRef.current = null;
    }
    if (inactivityPromptTimerRef.current) {
      clearTimeout(inactivityPromptTimerRef.current);
      inactivityPromptTimerRef.current = null;
    }
    if (inactivityCloseTimerRef.current) {
      clearTimeout(inactivityCloseTimerRef.current);
      inactivityCloseTimerRef.current = null;
    }
  }, []);

  const stopVoiceEngine = useCallback(async () => {
    clearInactivityTimers();
    if (idleFlushTimerRef.current) {
      clearTimeout(idleFlushTimerRef.current);
      idleFlushTimerRef.current = null;
    }
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (commandListeningRestartTimerRef.current) {
      clearTimeout(commandListeningRestartTimerRef.current);
      commandListeningRestartTimerRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (maxUtteranceTimerRef.current) {
      clearTimeout(maxUtteranceTimerRef.current);
      maxUtteranceTimerRef.current = null;
    }
    isListeningRef.current = false;
    setIsListening(false);
    try {
      await Voice.stop();
    } catch {
      // Ignored if already stopped
    }
    try {
      await Voice.destroy();
    } catch {
      // Ignored if already destroyed
    }
  }, [clearInactivityTimers]);
  stopVoiceEngineRef.current = stopVoiceEngine;

  const armInactivityTimer = useCallback(
    (sessionId: string) => {
      // If a prompt or close timer is already running for this active session, preserve countdown
      if (inactivityPromptTimerRef.current || inactivityCloseTimerRef.current) {
        return;
      }
      if (!sessionId || assistantStateRef.current !== 'listening') {
        return;
      }

      const config = VoiceSessionConfig.getConfig();
      hasPromptedInactivityRef.current = false;

      inactivityPromptTimerRef.current = setTimeout(async () => {
        inactivityPromptTimerRef.current = null;
        if (
          assistantStateRef.current !== 'listening' ||
          currentInteractionIdRef.current !== sessionId
        ) {
          return;
        }

        devLog(
          '[VoiceWakeWord] ⏳ 10s of listening silence. Prompting: "Are you still there?"',
        );
        hasPromptedInactivityRef.current = true;

        await stopVoiceEngine();

        const promptText =
          config.inactivityPromptText || 'Are you still there?';
        setSpokenResponseText(promptText);
        transitionState('speaking', sessionId);

        await RegiusSpeechService.speakResponse(promptText, {
          onStart: () => {
            if (currentInteractionIdRef.current === sessionId) {
              transitionState('speaking', sessionId);
            }
          },
          onEnded: () => {
            if (currentInteractionIdRef.current === sessionId) {
              startCommandListeningSessionRef.current();

              // Start 7-second grace closure timer
              inactivityCloseTimerRef.current = setTimeout(() => {
                inactivityCloseTimerRef.current = null;
                if (
                  assistantStateRef.current === 'listening' &&
                  currentInteractionIdRef.current === sessionId
                ) {
                  devLog(
                    '[VoiceWakeWord] ⏳ Grace period silence reached with no user input. Closing session gracefully.',
                  );
                  closeAssistantRef.current();
                }
              }, config.inactivityGracePeriodMs);
            }
          },
          onError: () => {
            if (currentInteractionIdRef.current === sessionId) {
              startCommandListeningSessionRef.current();
              inactivityCloseTimerRef.current = setTimeout(() => {
                inactivityCloseTimerRef.current = null;
                if (
                  assistantStateRef.current === 'listening' &&
                  currentInteractionIdRef.current === sessionId
                ) {
                  closeAssistantRef.current();
                }
              }, config.inactivityGracePeriodMs);
            }
          },
        });
      }, config.inactivityPromptDelayMs);
    },
    [stopVoiceEngine, transitionState],
  );

  const scheduleCommandListeningRestart = useCallback(
    (delayMs: number = 400) => {
      if (commandListeningRestartTimerRef.current) {
        clearTimeout(commandListeningRestartTimerRef.current);
        commandListeningRestartTimerRef.current = null;
      }
      if (assistantStateRef.current !== 'listening') {
        return;
      }
      commandListeningRestartTimerRef.current = setTimeout(() => {
        commandListeningRestartTimerRef.current = null;
        if (assistantStateRef.current === 'listening') {
          startCommandListeningSessionRef.current(false);
        }
      }, delayMs);
    },
    [],
  );

  const checkOnDeviceRecognitionAvailability = useCallback(
    async (
      locale: string = 'en-US',
    ): Promise<{ available: boolean; reason?: string }> => {
      if (Platform.OS !== 'android') {
        return { available: true };
      }
      const nativeVoice = NativeModules?.Voice as
        | {
            isOnDeviceSpeechAvailable?: (
              loc: string,
            ) => Promise<{ available?: boolean; reason?: string }>;
          }
        | undefined;
      if (typeof nativeVoice?.isOnDeviceSpeechAvailable !== 'function') {
        return {
          available: false,
          reason:
            'On-device speech recognition is unavailable in this build. Type your command below.',
        };
      }
      try {
        const res = await nativeVoice.isOnDeviceSpeechAvailable(locale);
        if (res?.available) {
          return { available: true };
        }
        return {
          available: false,
          reason:
            res?.reason ||
            'On-device speech recognition is unavailable on this device. Type your command below.',
        };
      } catch {
        return {
          available: false,
          reason:
            'Could not verify on-device speech recognition. Type your command below.',
        };
      }
    },
    [],
  );

  // Wake-word listening is disabled in this offline release until a verified local engine exists
  const scheduleWakeWordRestart = useCallback((_delayMs: number = 400) => {}, []);
  scheduleWakeWordRestartRef.current = scheduleWakeWordRestart;

  const startWakeWordEngine = useCallback(
    async (
      _forceRestart: boolean = false,
      _promptIfNeeded: boolean = false,
    ): Promise<boolean> => false,
    [],
  );
  startWakeWordEngineRef.current = startWakeWordEngine;

  // Utterance Finalizer: executes only when user finished speaking
  const finalizeUtterance = useCallback(
    async (forcedText?: string) => {
      if (isFinalizingRef.current) return;
      if (assistantStateRef.current !== 'listening') return;

      const candidate = (
        forcedText ||
        accumulatedTranscriptRef.current ||
        liveTranscriptRef.current ||
        ''
      ).trim();

      if (!candidate || isWakeWordOnly(candidate, wakeWordPhraseRef.current)) {
        return;
      }

      isFinalizingRef.current = true;
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      if (maxUtteranceTimerRef.current) {
        clearTimeout(maxUtteranceTimerRef.current);
        maxUtteranceTimerRef.current = null;
      }

      devLog(
        '[VoiceWakeWord] 🎯 Finalizing complete utterance:',
        candidate,
      );
      await stopVoiceEngine();

      await processAndExecuteCommandRef.current(
        candidate,
        currentInteractionIdRef.current,
      );
    },
    [stopVoiceEngine],
  );
  finalizeUtteranceRef.current = finalizeUtterance;

  // Starts Voice engine in active command listening mode (inside conversation loop)
  const startCommandListeningSession = useCallback(
    async (promptIfNeeded: boolean = true) => {
      if (commandListeningRestartTimerRef.current) {
        clearTimeout(commandListeningRestartTimerRef.current);
        commandListeningRestartTimerRef.current = null;
      }
      if (restartTimerRef.current) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      if (maxUtteranceTimerRef.current) {
        clearTimeout(maxUtteranceTimerRef.current);
        maxUtteranceTimerRef.current = null;
      }

      if (isStartingRef.current) {
        return;
      }
      isStartingRef.current = true;

      try {
        setIsSheetOpen(true);
        if (!currentInteractionIdRef.current) {
          currentInteractionIdRef.current =
            stateMachineRef.current.startNewSession();
        }
        const sessionId = currentInteractionIdRef.current;
        // Transition synchronously so "Hey, I'm ready." does not flash before listening starts
        transitionState('listening', sessionId);

        const hasPermission = promptIfNeeded
          ? await requestMicPermission()
          : await hasMicPermission();
        if (!hasPermission) {
          isListeningRef.current = false;
          setIsListening(false);
          stateMachineRef.current.reset();
          currentInteractionIdRef.current = '';
          setMicUnavailableReason(
            'Microphone permission is off. Type your command below.',
          );
          if (promptIfNeeded) {
            Toast.show({
              type: 'info',
              text1: 'Microphone Permission Required',
              text2: 'You can still type commands to Sia below.',
            });
          }
          return;
        }

        const localAvail = await checkOnDeviceRecognitionAvailability('en-US');
        if (!localAvail.available) {
          isListeningRef.current = false;
          setIsListening(false);
          stateMachineRef.current.reset();
          currentInteractionIdRef.current = '';
          setMicUnavailableReason(
            localAvail.reason ||
              'On-device speech recognition is unavailable. Type your command below.',
          );
          return;
        }

        setMicUnavailableReason(null);
        accumulatedTranscriptRef.current = '';
        isFinalizingRef.current = false;
        setLiveTranscript(null);

        try {
          await AudioPlayerService.stop();
        } catch {}
        try {
          await Voice.stop();
        } catch {}
        try {
          await Voice.destroy();
        } catch {}

        // Allow native audio session and SFSpeechRecognitionTask to yield cleanly
        await new Promise<void>(resolve => setTimeout(resolve, 300));

        // Guard: If assistant was closed or session changed during the 300ms pause, abort
        if (
          assistantStateRef.current !== 'listening' ||
          currentInteractionIdRef.current !== sessionId
        ) {
          return;
        }

        if (Platform.OS === 'android') {
          await Voice.start('en-US', { RECOGNIZER_ENGINE: 'ON_DEVICE' });
        } else {
          await Voice.start('en-US');
        }
        isListeningRef.current = true;
        setIsListening(true);
        devLog(
          '[VoiceWakeWord] 🎙️ Microphone active: Listening for command...',
        );

        // Arm the Siri-like inactivity timer (10s prompt + 7s closure)
        armInactivityTimer(sessionId);

        // Max utterance timeout: guard against continuous background noise (20s)
        maxUtteranceTimerRef.current = setTimeout(() => {
          if (
            assistantStateRef.current === 'listening' &&
            accumulatedTranscriptRef.current &&
            !isWakeWordOnly(
              accumulatedTranscriptRef.current,
              wakeWordPhraseRef.current,
            )
          ) {
            devLog(
              '[VoiceWakeWord] Max utterance duration reached, finalizing...',
            );
            finalizeUtteranceRef.current();
          }
        }, 20000);
      } catch (err) {
        console.warn(
          '[VoiceWakeWord] Error starting command listening session:',
          err,
        );
        isListeningRef.current = false;
        setIsListening(false);
        setMicUnavailableReason(
          'On-device speech recognition could not start. Type your command below.',
        );
      } finally {
        isStartingRef.current = false;
      }
    },
    [
      hasMicPermission,
      requestMicPermission,
      checkOnDeviceRecognitionAvailability,
      transitionState,
      armInactivityTimer,
    ],
  );
  startCommandListeningSessionRef.current = startCommandListeningSession;

  // Process & execute spoken or typed command cleanly through state machine
  const processAndExecuteCommand = useCallback(
    async (
      commandText: string,
      expectedSessionId?: string,
      inputSource: 'voice' | 'typed' = 'voice',
    ) => {
      const clean = commandText.trim();
      if (!clean) return;

      setIsSheetOpen(true);
      const sessionId =
        expectedSessionId ||
        currentInteractionIdRef.current ||
        stateMachineRef.current.startNewSession();
      if (!currentInteractionIdRef.current) {
        currentInteractionIdRef.current = sessionId;
      }
      if (expectedSessionId && expectedSessionId !== sessionId) {
        devLog('[VoiceWakeWord] Stale command session ignored');
        return;
      }

      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      if (maxUtteranceTimerRef.current) {
        clearTimeout(maxUtteranceTimerRef.current);
        maxUtteranceTimerRef.current = null;
      }

      // Step 1: Immediately pause microphone capture so Regius does not hear itself
      await stopVoiceEngine();

      // Step 2: Transition to processing state
      transitionState('processing', sessionId);
      setLastSpokenCommand(clean);
      setLiveTranscript(null);
      setErrorMessage(null);
      setSpokenResponseText(null);

      // Step 3: Interpret intent using VoiceCommandService
      const interpreted = VoiceCommandService.interpret(
        clean,
        pendingClarificationRef.current,
        assistantStateRef.current,
      );

      // A: Wake word only / repeated echo
      if (interpreted.intent === 'WAKE_WORD_ONLY') {
        if (sessionId !== currentInteractionIdRef.current) return;
        startCommandListeningSessionRef.current();
        return;
      }

      // B: Cancel pending clarification
      if (interpreted.intent === 'CANCEL') {
        pendingClarificationRef.current = null;
        setConfirmedActionTitle(
          interpreted.displayTitle || 'Request Cancelled',
        );
        setConfirmedActionBody(
          interpreted.displayBody || 'Previous request cancelled.',
        );
        const reply = interpreted.spokenConfirmation || 'Alright, cancelled.';

        transitionState('generatingResponse', sessionId);
        await RegiusSpeechService.speakResponse(reply, {
          onStart: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('speaking', sessionId);
              setSpokenResponseText(reply);
            }
          },
          onEnded: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('awaitingClarification', sessionId);
              if (inputSource === 'voice') {
                startCommandListeningSessionRef.current();
              }
            }
          },
          onError: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('awaitingClarification', sessionId);
              if (inputSource === 'voice') {
                startCommandListeningSessionRef.current();
              }
            }
          },
        });
        return;
      }

      // C: Command needs follow-up question / clarification (Section 8)
      if (interpreted.needsClarification) {
        pendingClarificationRef.current = interpreted.needsClarification;
        setPendingClarification(interpreted.needsClarification);
        setConfirmedActionTitle(
          interpreted.displayTitle || 'Information Needed',
        );
        setConfirmedActionBody(
          interpreted.displayBody || 'Please provide details.',
        );

        const question =
          interpreted.spokenConfirmation ||
          interpreted.needsClarification.question;

        const active = await RegiusSpeechService.getActiveVoice();
        setActiveVoiceName(active.voice.name);

        if (inputSource === 'typed' || !active.autoSpeak) {
          setSpokenResponseText(question);
          transitionState('awaitingClarification', sessionId);
          return;
        }

        transitionState('generatingResponse', sessionId);

        try {
          await RegiusSpeechService.speakResponse(question, {
            onStart: () => {
              if (sessionId === currentInteractionIdRef.current) {
                transitionState('speaking', sessionId);
                setSpokenResponseText(question);
              }
            },
            onEnded: () => {
              if (sessionId === currentInteractionIdRef.current) {
                // Return to listening for the user's answer!
                transitionState('awaitingClarification', sessionId);
                startCommandListeningSessionRef.current();
              }
            },
            onError: () => {
              if (sessionId === currentInteractionIdRef.current) {
                transitionState('awaitingClarification', sessionId);
              }
            },
          });
        } catch {
          if (sessionId === currentInteractionIdRef.current) {
            transitionState('awaitingClarification', sessionId);
          }
        }
        return;
      }

      // D: Unrecognized Command (Section 8)
      if (interpreted.intent === 'UNRECOGNIZED') {
        pendingClarificationRef.current = null;
        setConfirmedActionTitle(
          interpreted.displayTitle || 'Command Not Recognized',
        );
        setConfirmedActionBody(
          interpreted.displayBody ||
            'Try saying "Schedule sprint review", "Log meditation", or "Add task..."',
        );

        const clarification =
          interpreted.spokenConfirmation ||
          `I heard ${clean}, but I didn't recognize that command. Try saying Add a task, Set a reminder, or Log meditation.`;

        const active = await RegiusSpeechService.getActiveVoice();
        setActiveVoiceName(active.voice.name);

        if (active.autoSpeak) {
          transitionState('generatingResponse', sessionId);

          try {
            await RegiusSpeechService.speakResponse(clarification, {
              onStart: () => {
                if (sessionId === currentInteractionIdRef.current) {
                  transitionState('speaking', sessionId);
                  setSpokenResponseText(clarification);
                }
              },
              onEnded: () => {
                if (sessionId === currentInteractionIdRef.current) {
                  transitionState('unrecognized', sessionId);
                  // Automatic conversation loop: return to listening after 1.4s
                  if (loopTransitionTimerRef.current) {
                    clearTimeout(loopTransitionTimerRef.current);
                  }
                  loopTransitionTimerRef.current = setTimeout(() => {
                    if (
                      sessionId === currentInteractionIdRef.current &&
                      assistantStateRef.current === 'unrecognized'
                    ) {
                      startCommandListeningSessionRef.current();
                    }
                  }, 1400);
                }
              },
              onError: () => {
                if (sessionId === currentInteractionIdRef.current) {
                  transitionState('unrecognized', sessionId);
                  startCommandListeningSessionRef.current();
                }
              },
            });
          } catch {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('unrecognized', sessionId);
              startCommandListeningSessionRef.current();
            }
          }
        } else {
          transitionState('unrecognized', sessionId);
        }
        return;
      }

      // D0: Decline follow-up / graceful close (Scenario B)
      if (interpreted.intent === 'DECLINE_FOLLOW_UP') {
        pendingClarificationRef.current = null;
        setConfirmedActionTitle(
          interpreted.displayTitle || 'Session Completed',
        );
        setConfirmedActionBody(
          interpreted.displayBody ||
            'Alright! Take care. I’m here whenever you need me.',
        );
        const farewell =
          interpreted.spokenConfirmation ||
          'Alright! Take care. I’m here whenever you need me.';

        const active = await RegiusSpeechService.getActiveVoice();
        setActiveVoiceName(active.voice.name);

        transitionState('generatingResponse', sessionId);
        await RegiusSpeechService.speakResponse(farewell, {
          onStart: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('closing', sessionId);
              setSpokenResponseText(farewell);
            }
          },
          onEnded: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('completed', sessionId);
              closeAssistantRef.current();
            }
          },
          onError: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('completed', sessionId);
              closeAssistantRef.current();
            }
          },
        });
        return;
      }

      // D1: Explicit Goodbye / Session Dismissal (Section 7 & 10)
      if (interpreted.intent === 'GOODBYE' || interpreted.shouldEndSession) {
        pendingClarificationRef.current = null;
        setConfirmedActionTitle(interpreted.displayTitle || 'Session Ended');
        setConfirmedActionBody(
          interpreted.displayBody || 'Say "Hey Regius" whenever you need me.',
        );
        const farewell =
          interpreted.spokenConfirmation || 'Goodbye! Have a great day.';

        const active = await RegiusSpeechService.getActiveVoice();
        setActiveVoiceName(active.voice.name);

        transitionState('generatingResponse', sessionId);
        await RegiusSpeechService.speakResponse(farewell, {
          onStart: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('closing', sessionId);
              setSpokenResponseText(farewell);
            }
          },
          onEnded: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('completed', sessionId);
              closeAssistantRef.current();
            }
          },
          onError: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('completed', sessionId);
              closeAssistantRef.current();
            }
          },
        });
        return;
      }

      // D2: Courtesy / Thanks (Section 7)
      if (interpreted.intent === 'THANKS') {
        pendingClarificationRef.current = null;
        setConfirmedActionTitle(
          interpreted.displayTitle || 'You’re Welcome ✨',
        );
        setConfirmedActionBody(
          interpreted.displayBody ||
            "You're welcome! Is there anything else I can help with?",
        );
        const reply =
          interpreted.spokenConfirmation ||
          "You're welcome! Is there anything else I can help with?";

        const active = await RegiusSpeechService.getActiveVoice();
        setActiveVoiceName(active.voice.name);

        transitionState('generatingResponse', sessionId);
        await RegiusSpeechService.speakResponse(reply, {
          onStart: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('speaking', sessionId);
              setSpokenResponseText(reply);
            }
          },
          onEnded: () => {
            if (sessionId === currentInteractionIdRef.current) {
              // Explicitly enter awaiting_follow_up state and listen for the answer
              transitionState('awaiting_follow_up', sessionId);
              startCommandListeningSessionRef.current();
            }
          },
          onError: () => {
            if (sessionId === currentInteractionIdRef.current) {
              transitionState('awaiting_follow_up', sessionId);
              startCommandListeningSessionRef.current();
            }
          },
        });
        return;
      }

      // E: Valid Command: Execute Operation (Section 6)
      pendingClarificationRef.current = null;
      setSpeechFailed(false);
      setConfirmedActionTitle(
        interpreted.displayTitle || 'Working on your request...',
      );
      transitionState('executing', sessionId);

      // Brief yield so the UI renders the executing animation
      await new Promise<void>(resolve => setTimeout(resolve, 120));
      if (sessionId !== currentInteractionIdRef.current) return;

      const result = VoiceCommandService.execute(interpreted, {
        tasks: taskReminderContext.tasks,
        addTask: taskReminderContext.addTask,
        toggleTask: taskReminderContext.toggleTask,
        reminders: taskReminderContext.reminders,
        addReminder: taskReminderContext.addReminder,
        toggleReminder: taskReminderContext.toggleReminder,
        habits: taskReminderContext.habits,
        addHabit: taskReminderContext.addHabit,
        toggleHabit: taskReminderContext.toggleHabit,
        completeHabit: taskReminderContext.completeHabit,
      });

      lastExecutedResultRef.current = result;

      if (result.needsClarification) {
        if (sessionId !== currentInteractionIdRef.current) return;
        pendingClarificationRef.current = result.needsClarification;
        setPendingClarification(result.needsClarification);
        setConfirmedActionTitle(result.displayTitle || 'Choose an Option');
        setConfirmedActionBody(
          result.displayBody || result.needsClarification.question,
        );
        setResultSummary(result.resultSummary || result.displayTitle);
        setSpokenResponseText(result.spokenResponse);
        setErrorMessage(null);
        transitionState('awaitingClarification', sessionId);
        return;
      }

      if (!result.success) {
        if (sessionId !== currentInteractionIdRef.current) return;
        transitionState('error', sessionId);
        setConfirmedActionTitle(result.displayTitle || 'Command Failed');
        setConfirmedActionBody(
          result.displayBody || 'Could not complete operation.',
        );
        setResultSummary(result.resultSummary || result.displayTitle);
        setErrorMessage(result.error || result.displayBody);
        return;
      }

      // Step 4: Spoken Confirmation and Continuous Conversation Loop (Section 5 & 7)
      setConfirmedActionTitle(result.displayTitle);
      setConfirmedActionBody(result.displayBody);
      setResultSummary(result.resultSummary || result.displayTitle);
      setSpeechFailed(false);

      const responseToSpeak = result.spokenResponse;
      const active = await RegiusSpeechService.getActiveVoice();
      setActiveVoiceName(active.voice.name);

      if (active.autoSpeak) {
        transitionState('generatingResponse', sessionId);
        setSpokenResponseText(responseToSpeak);
        AudioSessionCoordinator.acquire('sia', () => {
          RegiusSpeechService.stop().catch(() => {});
        });

        try {
          const spoke = await RegiusSpeechService.speakResponse(responseToSpeak, {
            onStart: () => {
              if (sessionId === currentInteractionIdRef.current) {
                transitionState('speaking', sessionId);
                setSpokenResponseText(responseToSpeak);
              }
            },
            onEnded: () => {
              AudioSessionCoordinator.release('sia');
              if (sessionId === currentInteractionIdRef.current) {
                // Genuine playback finished -> Transition to success
                transitionState('success', sessionId);
                setSpeechFailed(false);
                if (Platform.OS === 'ios') {
                  Vibration.vibrate(40);
                } else {
                  Vibration.vibrate([0, 40, 30, 50]);
                }

                if (result.shouldEndSession) {
                  transitionState('completed', sessionId);
                  closeAssistantRef.current();
                  return;
                }
              }
            },
            onError: err => {
              AudioSessionCoordinator.release('sia');
              if (sessionId === currentInteractionIdRef.current) {
                console.warn('[VoiceWakeWord] Confirmation speech error:', err);
                // Operation succeeded, show actual text response when speech is unavailable
                transitionState('success', sessionId);
                setSpeechFailed(true);
                setErrorMessage(
                  'Voice unavailable offline — showing response.',
                );
              }
            },
          });

          if (!spoke && sessionId === currentInteractionIdRef.current) {
            AudioSessionCoordinator.release('sia');
            transitionState('success', sessionId);
            setSpeechFailed(true);
            setErrorMessage('Voice unavailable offline — showing response.');
          }
        } catch (err) {
          AudioSessionCoordinator.release('sia');
          if (sessionId === currentInteractionIdRef.current) {
            console.warn('[VoiceWakeWord] Speech synthesis exception:', err);
            transitionState('success', sessionId);
            setSpeechFailed(true);
            setErrorMessage(
              'Voice unavailable offline — showing response.',
            );
          }
        }
      } else {
        transitionState('success', sessionId);
        if (result.shouldEndSession) {
          closeAssistantRef.current();
          return;
        }
      }
    },
    [stopVoiceEngine, transitionState, taskReminderContext],
  );

  // Triggered when "Hey Regius" / "Hey Sia" is detected (Section 4)
  const lastTriggerTimeRef = useRef(0);
  const triggerWakeWord = useCallback(async () => {
    const initialNow = Date.now();
    if (assistantStateRef.current !== 'idle') return; // Guard against clobbering active conversation
    if (initialNow - lastTriggerTimeRef.current < 2500) return; // 2.5s cooldown guard

    const hasPermission = await requestMicPermission();
    if (!hasPermission) {
      Toast.show({
        type: 'info',
        text1: 'Microphone Permission Required',
        text2: 'Allow microphone access when you want to talk to Sia.',
      });
      return;
    }

    const now = Date.now();
    if (assistantStateRef.current !== 'idle') return;
    if (now - lastTriggerTimeRef.current < 2500) return;
    lastTriggerTimeRef.current = now;

    // Reset and start new session in State Machine
    const sessionId = stateMachineRef.current.startNewSession();
    currentInteractionIdRef.current = sessionId;
    pendingClarificationRef.current = null;

    try {
      // 1. Dual Haptic Burst
      if (Platform.OS === 'ios') {
        Vibration.vibrate(50);
      } else {
        Vibration.vibrate([0, 50, 40, 70]);
      }

      // 2. Transition to wakeWordDetected & stop background recognition
      transitionState('wakeWordDetected', sessionId);
      await stopVoiceEngine();

      // Yield 160ms for audio session to cleanly release recording mode before TrackPlayer playback
      await new Promise<void>(resolve => setTimeout(resolve, 160));

      if (sessionId !== currentInteractionIdRef.current) return;

      // 3. Transition to greeting
      transitionState('greeting', sessionId);
      const activeAssistantName =
        extractNameFromPhrase(wakeWordPhraseRef.current) ||
        DEFAULT_WAKE_WORD_PRESET.name ||
        'Regius';
      const greeting = await RegiusSpeechService.getFastWakeGreeting(
        activeAssistantName,
      );

      if (sessionId !== currentInteractionIdRef.current) return;

      setCurrentGreeting(greeting);
      setSpokenResponseText(greeting);

      const active = await RegiusSpeechService.getActiveVoice();
      setActiveVoiceName(active.voice.name);

      setLastSpokenCommand(null);
      setLiveTranscript(null);
      setConfirmedActionTitle(null);
      setConfirmedActionBody(null);
      setErrorMessage(null);

      // 4. Speak greeting with real lifecycle callbacks (Section 4, Critical)
      AudioSessionCoordinator.acquire('sia', () => {
        RegiusSpeechService.stop().catch(() => {});
      });
      const greeted = await RegiusSpeechService.speakGreeting(greeting, {
        onStart: () => {
          if (sessionId === currentInteractionIdRef.current) {
            transitionState('speaking', sessionId);
          }
        },
        onEnded: () => {
          AudioSessionCoordinator.release('sia');
          if (sessionId === currentInteractionIdRef.current) {
            devLog(
              '[VoiceWakeWord] Greeting playback completed. Starting listening...',
            );
            AudioPlayerService.stop().catch(() => {});
            startCommandListeningSessionRef.current();
          }
        },
        onError: (playbackErr: any) => {
          AudioSessionCoordinator.release('sia');
          console.warn(
            '[VoiceWakeWord] Greeting playback notice:',
            playbackErr,
          );
          if (sessionId === currentInteractionIdRef.current) {
            AudioPlayerService.stop().catch(() => {});
            startCommandListeningSessionRef.current();
          }
        },
      });
      if (!greeted && sessionId === currentInteractionIdRef.current) {
        AudioSessionCoordinator.release('sia');
        startCommandListeningSessionRef.current();
      }
    } catch (err) {
      console.warn(
        '[VoiceWakeWord] Error during wake word greeting flow:',
        err,
      );
      if (sessionId === currentInteractionIdRef.current) {
        startCommandListeningSessionRef.current();
      }
    }
  }, [requestMicPermission, stopVoiceEngine, transitionState]);

  triggerWakeWordRef.current = triggerWakeWord;
  processAndExecuteCommandRef.current = processAndExecuteCommand;

  // Single centralized Voice event listeners for the entire application session
  useEffect(() => {
    Voice.onSpeechStart = () => {
      clearInactivityTimers();
      isListeningRef.current = true;
      setIsListening(true);
      if (
        assistantStateRef.current !== 'idle' &&
        assistantStateRef.current !== 'wakeWordDetected' &&
        assistantStateRef.current !== 'greeting' &&
        assistantStateRef.current !== 'speaking' &&
        assistantStateRef.current !== 'generatingResponse' &&
        assistantStateRef.current !== 'executing' &&
        assistantStateRef.current !== 'processing'
      ) {
        devLog('[VoiceWakeWord] 🎤 Mic active: listening for command...');
        transitionState('listening', currentInteractionIdRef.current);
      }
    };

    Voice.onSpeechPartialResults = (e: SpeechResultsEvent) => {
      // While Regius/Sia is actively speaking, executing, processing, greeting or detecting, strictly ignore microphone input!
      if (
        assistantStateRef.current === 'speaking' ||
        assistantStateRef.current === 'executing' ||
        assistantStateRef.current === 'generatingResponse' ||
        assistantStateRef.current === 'processing' ||
        assistantStateRef.current === 'greeting' ||
        assistantStateRef.current === 'wakeWordDetected'
      ) {
        return;
      }

      const candidates = e.value || [];
      if (candidates.length === 0) return;

      // When Assistant is in listening mode: stream live transcript and handle silence debounce
      if (assistantStateRef.current === 'listening') {
        clearInactivityTimers();
        if (isFinalizingRef.current) return;
        const spokenSoFar = (candidates[0] || '').trim();
        if (!spokenSoFar) return;

        accumulatedTranscriptRef.current = spokenSoFar;
        setLiveTranscript(spokenSoFar);

        // Reset silence timeout: 1400ms after user stops speaking, finalize command
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }
        silenceTimerRef.current = setTimeout(() => {
          if (
            assistantStateRef.current === 'listening' &&
            accumulatedTranscriptRef.current &&
            !isWakeWordOnly(
              accumulatedTranscriptRef.current,
              wakeWordPhraseRef.current,
            )
          ) {
            finalizeUtteranceRef.current();
          }
        }, 1400);
        return;
      }

      // When Assistant is idle: check for wake word
      if (assistantStateRef.current === 'idle') {
        if (!isWakeWordEnabledRef.current) return;
        const rawHypothesis = (candidates[0] || '').trim();
        if (rawHypothesis) {
          devLog(
            `[VoiceWakeWord] 👂 Heard: "${rawHypothesis}" (Target: "${wakeWordPhraseRef.current}")`,
          );
        }

        let detected = false;
        for (const text of candidates) {
          const result = detectWakeWordInTranscript(
            text,
            wakeWordPhraseRef.current,
          );
          if (result.detected) {
            detected = true;
            if (idleFlushTimerRef.current) {
              clearTimeout(idleFlushTimerRef.current);
              idleFlushTimerRef.current = null;
            }
            devLog(
              `[VoiceWakeWord] 🎯 "${wakeWordPhraseRef.current}" matched in partials:`,
              result.matchedPhrase,
            );
            triggerWakeWordRef.current();
            break;
          }
        }

        // If speech was heard but wake word was not detected, schedule a clean buffer reset
        // after 1500ms of silence so unrelated speech doesn't concatenate into future attempts
        if (!detected && rawHypothesis) {
          if (idleFlushTimerRef.current) {
            clearTimeout(idleFlushTimerRef.current);
          }
          idleFlushTimerRef.current = setTimeout(() => {
            idleFlushTimerRef.current = null;
            if (assistantStateRef.current === 'idle') {
              devLog(
                '[VoiceWakeWord] 🧹 Flushing idle recognition buffer after silence...',
              );
              scheduleWakeWordRestartRef.current(100);
            }
          }, 1500);
        }
      }
    };

    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      if (
        assistantStateRef.current === 'speaking' ||
        assistantStateRef.current === 'executing' ||
        assistantStateRef.current === 'generatingResponse' ||
        assistantStateRef.current === 'processing' ||
        assistantStateRef.current === 'greeting' ||
        assistantStateRef.current === 'wakeWordDetected'
      ) {
        return;
      }

      const candidates = e.value || [];
      if (candidates.length === 0) return;

      if (assistantStateRef.current === 'listening') {
        if (isFinalizingRef.current) return;
        const candidate = (candidates[0] || '').trim();
        if (!candidate) return;

        accumulatedTranscriptRef.current = candidate;
        setLiveTranscript(candidate);

        // On Android, onSpeechResults fires only at the end of recognition
        if (Platform.OS === 'android') {
          finalizeUtteranceRef.current(candidate);
          return;
        }

        // On iOS, onSpeechResults fires on every intermediate hypothesis.
        // Update accumulated text and reset silence debounce timer (1400ms).
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }
        silenceTimerRef.current = setTimeout(() => {
          if (
            assistantStateRef.current === 'listening' &&
            accumulatedTranscriptRef.current &&
            !isWakeWordOnly(
              accumulatedTranscriptRef.current,
              wakeWordPhraseRef.current,
            )
          ) {
            finalizeUtteranceRef.current();
          }
        }, 1400);
        return;
      }

      if (assistantStateRef.current === 'idle') {
        if (!isWakeWordEnabledRef.current) return;
        const rawHypothesis = (candidates[0] || '').trim();
        if (rawHypothesis) {
          devLog(
            `[VoiceWakeWord] 🗣️ Final hypothesis: "${rawHypothesis}"`,
          );
        }

        let detected = false;
        for (const text of candidates) {
          const result = detectWakeWordInTranscript(
            text,
            wakeWordPhraseRef.current,
          );
          if (result.detected) {
            detected = true;
            if (idleFlushTimerRef.current) {
              clearTimeout(idleFlushTimerRef.current);
              idleFlushTimerRef.current = null;
            }
            devLog(
              `[VoiceWakeWord] 🎯 "${wakeWordPhraseRef.current}" matched in results:`,
              result.matchedPhrase,
            );
            triggerWakeWordRef.current();
            break;
          }
        }

        if (!detected && rawHypothesis) {
          if (idleFlushTimerRef.current) {
            clearTimeout(idleFlushTimerRef.current);
          }
          idleFlushTimerRef.current = setTimeout(() => {
            idleFlushTimerRef.current = null;
            if (assistantStateRef.current === 'idle') {
              devLog(
                '[VoiceWakeWord] 🧹 Flushing idle recognition buffer after silence...',
              );
              scheduleWakeWordRestartRef.current(100);
            }
          }, 1200);
        }
      }
    };

    Voice.onSpeechRecognized = (e: SpeechRecognizedEvent) => {
      if (
        assistantStateRef.current === 'speaking' ||
        assistantStateRef.current === 'executing' ||
        assistantStateRef.current === 'generatingResponse' ||
        assistantStateRef.current === 'processing' ||
        assistantStateRef.current === 'greeting' ||
        assistantStateRef.current === 'wakeWordDetected'
      ) {
        return;
      }

      if (assistantStateRef.current === 'listening') {
        if (e.isFinal && !isFinalizingRef.current) {
          devLog(
            '[VoiceWakeWord] 🏁 SFSpeechRecognizer reported isFinal: true',
          );
          finalizeUtteranceRef.current();
        }
      }
    };

    Voice.onSpeechEnd = () => {
      if (assistantStateRef.current !== 'idle') {
        devLog(
          '[VoiceWakeWord] 🔇 Speech stream ended, refreshing listener cycle...',
        );
      }
      isListeningRef.current = false;
      setIsListening(false);

      if (
        assistantStateRef.current === 'speaking' ||
        assistantStateRef.current === 'executing' ||
        assistantStateRef.current === 'generatingResponse' ||
        assistantStateRef.current === 'processing' ||
        assistantStateRef.current === 'greeting' ||
        assistantStateRef.current === 'wakeWordDetected'
      ) {
        return;
      }

      if (assistantStateRef.current === 'listening') {
        const text = (
          accumulatedTranscriptRef.current ||
          liveTranscriptRef.current ||
          ''
        ).trim();
        if (text && !isWakeWordOnly(text, wakeWordPhraseRef.current)) {
          finalizeUtteranceRef.current(text);
        }
      }
    };

    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      isListeningRef.current = false;
      setIsListening(false);

      if (
        assistantStateRef.current === 'speaking' ||
        assistantStateRef.current === 'executing' ||
        assistantStateRef.current === 'generatingResponse' ||
        assistantStateRef.current === 'processing' ||
        assistantStateRef.current === 'greeting' ||
        assistantStateRef.current === 'wakeWordDetected'
      ) {
        return;
      }

      const code = String(e.error?.code || '');
      const message = String(e.error?.message || '');
      const lowerMsg = message.toLowerCase();
      const lowerCode = code.toLowerCase();

      // Silence & timeout error codes (iOS & Android)
      const isSilenceTimeout =
        code === '7' ||
        code === '6' ||
        code === '203' ||
        code === '209' ||
        code === '1110' ||
        code === '1101' ||
        code === '1107' ||
        lowerCode.includes('1110') ||
        lowerCode.includes('cancel') ||
        lowerMsg.includes('no speech') ||
        lowerMsg.includes('no match') ||
        lowerMsg.includes('silence') ||
        lowerMsg.includes('1110') ||
        lowerMsg.includes('203') ||
        lowerMsg.includes('209') ||
        lowerMsg.includes('canceled') ||
        lowerMsg.includes('cancelled') ||
        (lowerCode === 'recognition_fail' &&
          (lowerMsg.includes('no speech') ||
            lowerMsg.includes('1110') ||
            lowerMsg.includes('cancel') ||
            lowerMsg.includes('silence')));

      const isPermissionError =
        code === '9' ||
        lowerMsg.includes('insufficient permissions') ||
        lowerMsg.includes('permission');

      if (!isSilenceTimeout) {
        console.warn(
          `[VoiceWakeWord] ⚠️ Voice recognition event (${code}): ${
            message || 'Unknown'
          }`,
        );
      }

      if (isPermissionError) {
        micPermissionDeniedRef.current = true;
        AsyncStorage.setItem(MIC_PERMISSION_DENIED_KEY, 'true').catch(() => {});
        setMicUnavailableReason(
          'Microphone permission is off. Type your command below.',
        );
        return;
      }

      if (assistantStateRef.current === 'listening') {
        const text = (
          accumulatedTranscriptRef.current ||
          liveTranscriptRef.current ||
          ''
        ).trim();
        if (text && !isWakeWordOnly(text, wakeWordPhraseRef.current)) {
          finalizeUtteranceRef.current(text);
        } else if (!isSilenceTimeout) {
          setMicUnavailableReason(
            message ||
              'On-device speech recognition is unavailable. Type your command below.',
          );
        }
      }
    };

    return () => {
      try {
        Voice.destroy().then(Voice.removeAllListeners);
      } catch {
        // Ignored
      }
    };
  }, [clearInactivityTimers, transitionState, scheduleCommandListeningRestart]);

  // Load saved preference from VoiceSettingsService ONCE on mount
  useEffect(() => {
    let mounted = true;
    Promise.all([
      VoiceSettingsService.getSettings(),
      AsyncStorage.getItem(MIC_PERMISSION_DENIED_KEY).catch(() => null),
    ]).then(([settings, deniedFlag]) => {
      if (mounted) {
        micPermissionDeniedRef.current = deniedFlag === 'true';
        // Force wake-word listening off in this offline release, including for prior opt-ins
        if (settings.wakeWordEnabled) {
          VoiceSettingsService.saveSettings({ wakeWordEnabled: false }).catch(
            () => {},
          );
        }
        const phrase =
          settings.wakeWordPhrase || DEFAULT_WAKE_WORD_PRESET.phrase;
        setIsWakeWordEnabledState(false);
        isWakeWordEnabledRef.current = false;
        setWakeWordPhraseState(phrase);
        wakeWordPhraseRef.current = phrase;
        WakeWordService.setWakePhrase(phrase);
        setActiveWakePhrase(phrase);
        AudioPlayerService.setup().catch(() => {});
        const activeAssistantName =
          extractNameFromPhrase(phrase) ||
          DEFAULT_WAKE_WORD_PRESET.name ||
          'Regius';
        RegiusSpeechService.warmupVoice(
          settings.selectedVoiceId,
          activeAssistantName,
        ).catch(() => {});
      }
    });

    return () => {
      mounted = false;
      stopVoiceEngineRef.current();
    };
  }, []);

  // Monitor AppState (foreground vs background)
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (nextAppState.match(/inactive|background/)) {
          stopVoiceEngineRef.current();
          RegiusSpeechService.stop();
        }
        appState.current = nextAppState;
      },
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const setWakeWordPhrase = useCallback(
    async (phrase: string): Promise<boolean> => {
      const validation = validateWakePhrase(phrase);
      if (!validation.isValid) {
        Toast.show({
          type: 'error',
          text1: 'Invalid Wake Word',
          text2:
            validation.error || 'Phrase not supported by detection engine.',
        });
        return false;
      }

      const formatted = validation.phrase;
      setWakeWordPhraseState(formatted);
      wakeWordPhraseRef.current = formatted;
      WakeWordService.setWakePhrase(formatted);
      setActiveWakePhrase(formatted);
      await VoiceSettingsService.saveSettings({ wakeWordPhrase: formatted });

      Toast.show({
        type: 'success',
        text1: 'Wake Word Updated',
        text2: `Listening for "${formatted}"`,
      });
      return true;
    },
    [],
  );

  const setWakeWordEnabled = useCallback(
    async (enabled: boolean, silent: boolean = false) => {
      setIsWakeWordEnabledState(false);
      isWakeWordEnabledRef.current = false;
      await VoiceSettingsService.saveSettings({ wakeWordEnabled: false });
      await stopVoiceEngineRef.current();
      if (!silent) {
        Toast.show({
          type: 'info',
          text1: enabled ? 'Wake Word Unavailable Offline' : 'Wake Word Disabled',
          text2:
            'Hands-free "Hey Sia" is disabled in this release. Use tap-to-talk or typed commands.',
        });
      }
    },
    [],
  );

  const resetToDefaults = useCallback(async () => {
    const defaults = await VoiceSettingsService.clearSettings();
    const defaultPhrase = DEFAULT_WAKE_WORD_PRESET.phrase;

    setIsWakeWordEnabledState(false);
    isWakeWordEnabledRef.current = false;
    setWakeWordPhraseState(defaultPhrase);
    wakeWordPhraseRef.current = defaultPhrase;
    WakeWordService.setWakePhrase(defaultPhrase);
    setActiveWakePhrase(defaultPhrase);

    await RegiusSpeechService.warmupVoice(defaults.selectedVoiceId).catch(
      () => {},
    );
    await stopVoiceEngineRef.current();

    Toast.show({
      type: 'success',
      text1: 'Voice Settings Reset',
      text2: `Cleared storage. Active wake word: "${defaultPhrase}"`,
    });
  }, []);

  const startWakeWordListening = useCallback(async () => {
    // Wake-word listening is disabled in this offline release
  }, []);

  // Retry voice confirmation without re-executing original operation
  const retryConfirmationSpeech = useCallback(async () => {
    if (!lastExecutedResultRef.current?.spokenResponse) return;
    const textToSpeak = lastExecutedResultRef.current.spokenResponse;
    const sessionId = currentInteractionIdRef.current;
    setSpeechFailed(false);
    setErrorMessage(null);

    transitionState('generatingResponse', sessionId);
    try {
      await RegiusSpeechService.speakResponse(textToSpeak, {
        onStart: () => {
          if (sessionId === currentInteractionIdRef.current) {
            transitionState('speaking', sessionId);
            setSpokenResponseText(textToSpeak);
          }
        },
        onEnded: () => {
          if (sessionId === currentInteractionIdRef.current) {
            transitionState('success', sessionId);
            setSpeechFailed(false);
            if (Platform.OS === 'ios') {
              Vibration.vibrate(40);
            } else {
              Vibration.vibrate([0, 40, 30, 50]);
            }
          }
        },
        onError: () => {
          if (sessionId === currentInteractionIdRef.current) {
            transitionState('success', sessionId);
            setSpeechFailed(true);
            setErrorMessage('Voice confirmation retry failed.');
          }
        },
      });
    } catch {
      if (sessionId === currentInteractionIdRef.current) {
        transitionState('success', sessionId);
        setSpeechFailed(true);
        setErrorMessage('Voice confirmation retry failed.');
      }
    }
  }, [transitionState]);

  const openAssistant = useCallback((initialCommand?: string) => {
    RegiusSpeechService.stop();
    stopVoiceEngineRef.current();

    const sessionId = stateMachineRef.current.startNewSession();
    currentInteractionIdRef.current = sessionId;
    pendingClarificationRef.current = null;
    setPendingClarification(null);
    lastExecutedResultRef.current = null;
    accumulatedTranscriptRef.current = '';
    isFinalizingRef.current = false;

    setIsSheetOpen(true);
    setLiveTranscript(null);
    setLastSpokenCommand(null);
    setConfirmedActionTitle(null);
    setConfirmedActionBody(null);
    setResultSummary(null);
    setSpeechFailed(false);
    setSpokenResponseText(null);
    setErrorMessage(null);
    setMicUnavailableReason(null);

    if (initialCommand) {
      processAndExecuteCommandRef.current(initialCommand, sessionId, 'typed');
    } else {
      startCommandListeningSessionRef.current(true);
    }
  }, []);

  const submitTypedCommand = useCallback(async (command: string) => {
    const clean = command.trim();
    if (!clean) return;
    setTypedDraft('');
    setIsSheetOpen(true);
    if (!currentInteractionIdRef.current) {
      currentInteractionIdRef.current = stateMachineRef.current.startNewSession();
    }
    await processAndExecuteCommandRef.current(
      clean,
      currentInteractionIdRef.current,
      'typed',
    );
  }, []);

  const openVoiceSettings = useCallback(() => {
    isStartingRef.current = false;
    clearInactivityTimers();
    if (loopTransitionTimerRef.current) {
      clearTimeout(loopTransitionTimerRef.current);
      loopTransitionTimerRef.current = null;
    }
    if (maxUtteranceTimerRef.current) {
      clearTimeout(maxUtteranceTimerRef.current);
      maxUtteranceTimerRef.current = null;
    }
    RegiusSpeechService.stop();
    stopVoiceEngineRef.current();
    stateMachineRef.current.reset();
    currentInteractionIdRef.current = '';
    shouldReopenAfterSettingsRef.current = true;
    setIsSheetOpen(false);
    navigate('VoiceStudioScreen');
  }, [clearInactivityTimers]);

  const resumeAssistantFromSettings = useCallback(() => {
    if (!shouldReopenAfterSettingsRef.current) return;
    shouldReopenAfterSettingsRef.current = false;
    stateMachineRef.current.reset();
    setIsSheetOpen(true);
  }, []);

  const stopListeningForPrompts = useCallback(() => {
    isStartingRef.current = false;
    clearInactivityTimers();
    if (loopTransitionTimerRef.current) {
      clearTimeout(loopTransitionTimerRef.current);
      loopTransitionTimerRef.current = null;
    }
    if (maxUtteranceTimerRef.current) {
      clearTimeout(maxUtteranceTimerRef.current);
      maxUtteranceTimerRef.current = null;
    }
    RegiusSpeechService.stop();
    stopVoiceEngineRef.current();
    stateMachineRef.current.reset();
    currentInteractionIdRef.current = '';
  }, [clearInactivityTimers]);

  const closeAssistant = useCallback(() => {
    shouldReopenAfterSettingsRef.current = false;
    setTypedDraft('');
    setIsSheetOpen(false);
    isStartingRef.current = false;
    clearInactivityTimers();
    if (loopTransitionTimerRef.current) {
      clearTimeout(loopTransitionTimerRef.current);
      loopTransitionTimerRef.current = null;
    }
    if (maxUtteranceTimerRef.current) {
      clearTimeout(maxUtteranceTimerRef.current);
      maxUtteranceTimerRef.current = null;
    }
    stateMachineRef.current.reset();
    currentInteractionIdRef.current = '';
    pendingClarificationRef.current = null;
    setPendingClarification(null);
    lastExecutedResultRef.current = null;
    accumulatedTranscriptRef.current = '';
    isFinalizingRef.current = false;

    RegiusSpeechService.stop();
    stopVoiceEngineRef.current();

    setCurrentGreeting(null);
    setLastSpokenCommand(null);
    setLiveTranscript(null);
    setConfirmedActionTitle(null);
    setConfirmedActionBody(null);
    setResultSummary(null);
    setSpeechFailed(false);
    setSpokenResponseText(null);
    setErrorMessage(null);
    setMicUnavailableReason(null);
  }, [clearInactivityTimers]);
  closeAssistantRef.current = closeAssistant;

  const toggleMicInSheet = useCallback(() => {
    if (loopTransitionTimerRef.current) {
      clearTimeout(loopTransitionTimerRef.current);
      loopTransitionTimerRef.current = null;
    }

    if (
      assistantStateRef.current === 'speaking' ||
      assistantStateRef.current === 'greeting'
    ) {
      RegiusSpeechService.stop();
      startCommandListeningSessionRef.current();
      return;
    }

    if (assistantStateRef.current === 'listening') {
      const current = (
        accumulatedTranscriptRef.current ||
        liveTranscriptRef.current ||
        ''
      ).trim();
      if (current && !isWakeWordOnly(current)) {
        finalizeUtteranceRef.current(current);
      } else {
        stopVoiceEngineRef.current();
      }
    } else {
      // From success, unrecognized, error, or idle -> restart listening for another command
      setLastSpokenCommand(null);
      setLiveTranscript(null);
      setConfirmedActionTitle(null);
      setConfirmedActionBody(null);
      setResultSummary(null);
      setSpeechFailed(false);
      setSpokenResponseText(null);
      setErrorMessage(null);
      startCommandListeningSessionRef.current();
    }
  }, []);

  const interruptSpeech = useCallback(async () => {
    if (loopTransitionTimerRef.current) {
      clearTimeout(loopTransitionTimerRef.current);
      loopTransitionTimerRef.current = null;
    }
    await RegiusSpeechService.stop();
    setSpokenResponseText(null);
    startCommandListeningSessionRef.current();
  }, []);

  return (
    <VoiceWakeWordContext.Provider
      value={{
        isWakeWordEnabled,
        setWakeWordEnabled,
        wakeWordPhrase,
        setWakeWordPhrase,
        assistantName,
        supportedWakeWords: SUPPORTED_WAKE_WORD_PRESETS,
        validateWakeWord: validateWakePhrase,
        testWakeWordRecognition: (transcript: string, phrase?: string) =>
          testWakeWordRecognition(
            transcript,
            phrase || wakeWordPhraseRef.current,
          ),
        isListening,
        isAssistantOpen: isSheetOpen || assistantState !== 'idle',
        assistantState,
        greetingText: currentGreeting,
        activeVoiceName,
        lastSpokenCommand,
        liveTranscript,
        confirmedActionTitle,
        confirmedActionBody,
        resultSummary,
        spokenResponseText,
        errorMessage,
        micUnavailableReason,
        speechFailed,
        openAssistant,
        closeAssistant,
        openVoiceSettings,
        resumeAssistantFromSettings,
        submitTypedCommand,
        triggerWakeWord,
        retryConfirmationSpeech,
        resetToDefaults,
        startWakeWordListening,
      }}
    >
      {children}

      {/* Global Voice Assistant Sheet Accessible Everywhere */}
      <VoiceAssistantSheet
        visible={isSheetOpen || assistantState !== 'idle'}
        onClose={closeAssistant}
        onStopListening={stopListeningForPrompts}
        onOpenSettings={openVoiceSettings}
        typedCommand={typedDraft}
        onChangeTypedCommand={setTypedDraft}
        assistantName={assistantName}
        wakeWordPhrase={wakeWordPhrase}
        onActionSelected={actionType => {
          let commandText = actionType;
          if (actionType === 'log_meditation') {
            commandText = 'Log 20-min meditation';
          } else if (actionType === 'schedule_sprint') {
            commandText = 'Schedule sprint review at 3 PM';
          }
          submitTypedCommand(commandText);
        }}
        assistantState={assistantState}
        greetingText={currentGreeting}
        activeVoiceName={activeVoiceName}
        lastSpokenCommand={lastSpokenCommand}
        liveTranscript={liveTranscript}
        confirmedActionTitle={confirmedActionTitle}
        confirmedActionBody={confirmedActionBody}
        resultSummary={resultSummary}
        spokenResponseText={spokenResponseText}
        pendingClarification={pendingClarification}
        errorMessage={errorMessage}
        micUnavailableReason={micUnavailableReason}
        speechFailed={speechFailed}
        onMicPress={toggleMicInSheet}
        onSubmitTypedCommand={submitTypedCommand}
        onRetrySpeech={retryConfirmationSpeech}
        onInterruptSpeech={interruptSpeech}
      />
    </VoiceWakeWordContext.Provider>
  );
};

export const useVoiceWakeWord = (): VoiceWakeWordContextType => {
  const context = useContext(VoiceWakeWordContext);
  if (!context) {
    throw new Error(
      'useVoiceWakeWord must be used within a VoiceWakeWordProvider',
    );
  }
  return context;
};

export const useOptionalVoiceWakeWord = (): VoiceWakeWordContextType | null => {
  return useContext(VoiceWakeWordContext) ?? null;
};

export default VoiceWakeWordContext;
