import { Platform, NativeModules } from 'react-native';
import Voice from '@react-native-voice/voice';
import { WakeWordService } from '../src/Services/WakeWord/WakeWordService';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('@react-native-voice/voice', () => ({
  __esModule: true,
  default: {
    start: jest.fn(() => Promise.resolve()),
    stop: jest.fn(() => Promise.resolve()),
    destroy: jest.fn(() => Promise.resolve()),
    removeAllListeners: jest.fn(),
  },
}));

describe('WakeWordService Android On-Device STT Guard', () => {
  const originalOS = Platform.OS;
  const originalNativeVoice = NativeModules.Voice;

  beforeEach(() => {
    jest.clearAllMocks();
    (Platform as any).OS = 'android';
    (WakeWordService as any).isEnabled = true;
    (WakeWordService as any).currentState = 'idle';
  });

  afterEach(() => {
    (Platform as any).OS = originalOS;
    NativeModules.Voice = originalNativeVoice;
  });

  it('refuses to start Voice when Android on-device speech recognition is unavailable', async () => {
    const onError = jest.fn();
    WakeWordService.onError(onError);
    NativeModules.Voice = {
      isOnDeviceSpeechAvailable: jest.fn(() =>
        Promise.resolve({ available: false, reason: 'Offline pack missing' }),
      ),
    };

    const started = await WakeWordService.startListening();

    expect(started).toBe(false);
    expect(Voice.start).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith('Offline pack missing');
  });

  it('starts Android Voice exclusively with RECOGNIZER_ENGINE ON_DEVICE when available', async () => {
    NativeModules.Voice = {
      isOnDeviceSpeechAvailable: jest.fn(() =>
        Promise.resolve({ available: true }),
      ),
    };

    const started = await WakeWordService.startListening();

    expect(started).toBe(true);
    expect(Voice.start).toHaveBeenCalledTimes(1);
    expect(Voice.start).toHaveBeenCalledWith('en-US', {
      RECOGNIZER_ENGINE: 'ON_DEVICE',
    });
  });
});
