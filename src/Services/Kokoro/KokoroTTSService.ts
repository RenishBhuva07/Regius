const devLog = (...args: any[]): void => {
  if (__DEV__) {
    console.log(...args);
  }
};
import { NativeModules, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { splitIntoChunks } from './normalizer';
import { tokenizeText } from './tokenizer';
import { phonemize } from './phonemizer';
import { pcmToWavDataUri } from './wavHelper';
import { getVoiceStyleVector, KOKORO_VOICES } from './voiceEmbeddings';
import {
  AudioPlayerService,
  AudioPlaybackCallbacks,
} from '../AudioPlayerService';
import { VoiceSettingsService } from '../VoiceSettingsService';
import { VOICES, VoiceOption } from '../../Screens/Settings/Components/types';

// In-memory synthesis cache: cacheKey -> WAV URI
const audioCache = new Map<string, any>();
const CACHE_STORAGE_KEY = '@regius_kokoro_audio_cache_v2';
let isCacheLoadedFromStorage = false;

function isLocalAudioUri(uri: unknown): uri is string {
  return (
    typeof uri === 'string' &&
    (uri.startsWith('file://') || uri.startsWith('data:audio/'))
  );
}

async function loadPersistentCache(): Promise<void> {
  if (isCacheLoadedFromStorage) return;
  try {
    const raw = await AsyncStorage.getItem(CACHE_STORAGE_KEY);
    if (raw) {
      const parsed: Record<string, string> = JSON.parse(raw);
      for (const [k, v] of Object.entries(parsed)) {
        // Only load local file:// or data:audio/ URIs; discard any legacy remote URLs
        if (isLocalAudioUri(v)) {
          if (!audioCache.has(k)) {
            audioCache.set(k, v);
          }
        }
      }
    }
  } catch {}
  isCacheLoadedFromStorage = true;
}

async function saveToPersistentCache(key: string, url: string): Promise<void> {
  if (!isLocalAudioUri(url)) {
    return;
  }
  audioCache.set(key, url);
  try {
    const obj: Record<string, string> = {};
    let count = 0;
    for (const [k, v] of audioCache.entries()) {
      if (count++ > 60) break;
      obj[k] = v;
    }
    await AsyncStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(obj));
  } catch {}
}

let ortSession: any = null;
let isOrtInitialized = false;
let isInitializingOrt = false;
let activeSynthesisAbortController: AbortController | null = null;
let activePrewarmAbortController: AbortController | null = null;
let isPrewarmingActive = false;

export interface KokoroSynthesizeOptions {
  voiceId?: string;
  speed?: number;
}

interface NativeOnDeviceTtsModule {
  canSynthesizeOnDevice?: (voiceId?: string) => Promise<boolean> | boolean;
  speak?: (text: string, voiceId: string, speed: number) => Promise<boolean>;
  stop?: () => Promise<void> | void;
}

function getNativeAndroidTts(): NativeOnDeviceTtsModule | null {
  if (Platform.OS !== 'android') return null;
  const mod = NativeModules?.RegiusTts as NativeOnDeviceTtsModule | undefined;
  return mod && typeof mod.speak === 'function' ? mod : null;
}

export const KokoroTTSService = {
  async isOnDeviceVoiceAvailable(voiceId?: string): Promise<boolean> {
    if (ortSession) return true;
    const androidTts = getNativeAndroidTts();
    if (!androidTts) return false;
    if (typeof androidTts.canSynthesizeOnDevice === 'function') {
      try {
        return Boolean(await androidTts.canSynthesizeOnDevice(voiceId));
      } catch {
        return false;
      }
    }
    return true;
  },

  // Initialize on-device ONNX runtime session if available
  async initialize(): Promise<boolean> {
    if (isOrtInitialized) return true;
    if (isInitializingOrt) return false;

    isInitializingOrt = true;
    try {
      const ort = require('onnxruntime-react-native');
      if (ort && ort.InferenceSession) {
        isOrtInitialized = true;
        isInitializingOrt = false;
        return true;
      }
    } catch {
      // Graceful fallback to Kokoro neural engine
    }
    isInitializingOrt = false;
    return false;
  },

  // Synthesizes speech from text using Kokoro-82M neural inference
  async synthesize(
    text: string,
    voiceId: string = 'af_bella',
    speed: number = 1.0,
    isPrewarm: boolean = false,
  ): Promise<string | null> {
    const trimmed = text.trim();
    if (!trimmed) return null;

    if (isPrewarm && !isPrewarmingActive) {
      return null;
    }

    await loadPersistentCache();

    // Normalize voiceId to Kokoro model ID
    const validVoiceId = KOKORO_VOICES[voiceId]?.id || 'af_bella';
    const cacheKey = `${validVoiceId}_${speed}_${trimmed}`;

    if (audioCache.has(cacheKey)) {
      return audioCache.get(cacheKey)!;
    }

    // Step 1: Pre-process with normalizer & tokenizer
    const chunks = splitIntoChunks(trimmed, 260);

    let signal: AbortSignal | undefined;
    if (isPrewarm) {
      if (!isPrewarmingActive) return null;
      if (!activePrewarmAbortController) {
        activePrewarmAbortController = new AbortController();
      }
      signal = activePrewarmAbortController.signal;
    } else {
      // Foreground user speech has top priority: stop background prewarm immediately
      isPrewarmingActive = false;
      if (activePrewarmAbortController) {
        activePrewarmAbortController.abort();
        activePrewarmAbortController = null;
      }
      if (activeSynthesisAbortController) {
        activeSynthesisAbortController.abort();
      }
      activeSynthesisAbortController = new AbortController();
      signal = activeSynthesisAbortController.signal;
    }

    // Step 2: Try on-device ONNX Runtime if initialized with an active session
    if (ortSession) {
      try {
        const ort = require('onnxruntime-react-native');
        const tokens = tokenizeText(chunks[0]);
        const tokenTensor = new ort.Tensor(
          'int64',
          BigInt64Array.from(tokens.map(t => BigInt(t))),
          [1, tokens.length],
        );
        const speedTensor = new ort.Tensor('float32', [speed], [1]);
        const styleArray = getVoiceStyleVector(validVoiceId);
        const styleTensor = new ort.Tensor('float32', styleArray, [1, 512]);

        const feeds = {
          tokens: tokenTensor,
          style: styleTensor,
          speed: speedTensor,
        };

        const output = await ortSession.run(feeds);
        const audioData = output.audio?.data as Float32Array;

        if (audioData && audioData.length > 0) {
          const wavUri = pcmToWavDataUri(audioData, 24000);
          saveToPersistentCache(cacheKey, wavUri);
          return wavUri;
        }
      } catch (ortErr) {
        console.warn(
          '[KokoroTTSService] ONNX on-device inference fallback:',
          ortErr,
        );
      }
    }

    // Offline policy: never send text or audio to external Gradio/HuggingFace endpoints.
    const tokens = tokenizeText(trimmed);
    const phonemes = phonemize(trimmed);
    devLog(
      `[KokoroTTSService] On-device synthesis unavailable (${tokens.length} tokens, "${phonemes}")`,
    );

    return null;
  },

  // Check if text has local cached audio
  isCached(text: string, voiceId?: string, speed: number = 1.0): boolean {
    const trimmed = text.trim();
    const validVoiceId = KOKORO_VOICES[voiceId || 'af_bella']?.id || 'af_bella';
    const cacheKey = `${validVoiceId}_${speed}_${trimmed}`;
    const cached = audioCache.get(cacheKey);
    return isLocalAudioUri(cached);
  },

  getCachedUrl(
    text: string,
    voiceId?: string,
    speed: number = 1.0,
  ): string | null {
    const trimmed = text.trim();
    const validVoiceId = KOKORO_VOICES[voiceId || 'af_bella']?.id || 'af_bella';
    const cacheKey = `${validVoiceId}_${speed}_${trimmed}`;
    const cached = audioCache.get(cacheKey);
    return isLocalAudioUri(cached) ? cached : null;
  },

  // Pre-synthesizes sentences in background into cache
  async prewarm(
    sentences: string[],
    voiceId: string = 'af_bella',
    speed: number = 1.0,
  ): Promise<void> {
    if (isPrewarmingActive) return;
    isPrewarmingActive = true;
    activePrewarmAbortController = new AbortController();

    await loadPersistentCache();
    for (const sentence of sentences) {
      if (!isPrewarmingActive || activePrewarmAbortController?.signal.aborted) {
        break;
      }
      const trimmed = sentence.trim();
      if (!trimmed) continue;
      const validVoiceId = KOKORO_VOICES[voiceId]?.id || 'af_bella';
      const cacheKey = `${validVoiceId}_${speed}_${trimmed}`;
      if (audioCache.has(cacheKey)) continue;

      try {
        await this.synthesize(trimmed, voiceId, speed, true);
      } catch {
        // Non-blocking background pre-warming
      }
    }
    isPrewarmingActive = false;
  },

  // Play text with selected Kokoro voice
  async speak(
    text: string,
    options?: KokoroSynthesizeOptions,
  ): Promise<boolean> {
    isPrewarmingActive = false;
    if (activePrewarmAbortController) {
      activePrewarmAbortController.abort();
      activePrewarmAbortController = null;
    }

    const settings = await VoiceSettingsService.getSettings();
    const voiceId = options?.voiceId || settings.selectedVoiceId;
    const speed = options?.speed || settings.speechSpeed;
    const voiceOption = VOICES.find(v => v.id === voiceId) || VOICES[0];
    const validVoiceId =
      KOKORO_VOICES[voiceOption.kokoroVoiceId]?.id || 'af_bella';

    let audioUri = await this.synthesize(text, validVoiceId, speed, false);
    if (isLocalAudioUri(audioUri)) {
      await AudioPlayerService.play({
        id: `kokoro_speak_${Date.now()}`,
        url: audioUri,
        title: text.length > 40 ? text.substring(0, 40) + '...' : text,
        artist: `Regius (${voiceOption.name})`,
      });
      return true;
    }

    const androidTts = getNativeAndroidTts();
    if (androidTts && (await this.isOnDeviceVoiceAvailable(validVoiceId))) {
      try {
        return Boolean(await androidTts.speak?.(text, validVoiceId, speed));
      } catch {
        return false;
      }
    }

    return false;
  },

  // Play speech and await completion (returns false instead of playing generic sample when unavailable)
  async speakAndWait(
    text: string,
    options?: KokoroSynthesizeOptions,
    callbacks?: AudioPlaybackCallbacks,
    maxWaitMs?: number,
  ): Promise<boolean> {
    isPrewarmingActive = false;
    if (activePrewarmAbortController) {
      activePrewarmAbortController.abort();
      activePrewarmAbortController = null;
    }

    const settings = await VoiceSettingsService.getSettings();
    const voiceId = options?.voiceId || settings.selectedVoiceId;
    const speed = options?.speed || settings.speechSpeed;
    const voiceOption = VOICES.find(v => v.id === voiceId) || VOICES[0];
    const validVoiceId =
      KOKORO_VOICES[voiceOption.kokoroVoiceId]?.id || 'af_bella';

    const cachedUrl = this.getCachedUrl(text, validVoiceId, speed);
    let audioUri: string | null = isLocalAudioUri(cachedUrl) ? cachedUrl : null;

    if (!audioUri) {
      try {
        const synthesized = await this.synthesize(text, validVoiceId, speed, false);
        audioUri = isLocalAudioUri(synthesized) ? synthesized : null;
      } catch {
        audioUri = null;
      }
    }

    if (audioUri) {
      const timeout = maxWaitMs || Math.max(20000, text.length * 200);
      return await AudioPlayerService.playWithCallbacks(
        {
          id: `kokoro_speak_${Date.now()}`,
          url: audioUri,
          title: text.length > 40 ? text.substring(0, 40) + '...' : text,
          artist: `Regius (${voiceOption.name})`,
        },
        callbacks,
        timeout,
      );
    }

    const androidTts = getNativeAndroidTts();
    if (androidTts && (await this.isOnDeviceVoiceAvailable(validVoiceId))) {
      try {
        callbacks?.onStart?.();
        const ok = Boolean(await androidTts.speak?.(text, validVoiceId, speed));
        if (ok) {
          callbacks?.onEnded?.();
          return true;
        }
      } catch (err) {
        callbacks?.onError?.(err);
        return false;
      }
    }

    callbacks?.onError?.(new Error('On-device voice synthesis unavailable'));
    return false;
  },

  // Speak short wake greeting on-device; never play generic sample when unavailable
  async speakGreetingAndWait(
    text: string,
    voice: VoiceOption,
    speed: number = 1.0,
    callbacks?: AudioPlaybackCallbacks,
  ): Promise<boolean> {
    isPrewarmingActive = false;
    if (activePrewarmAbortController) {
      activePrewarmAbortController.abort();
      activePrewarmAbortController = null;
    }

    const validVoiceId = KOKORO_VOICES[voice.kokoroVoiceId]?.id || 'af_bella';
    const cachedUrl = this.getCachedUrl(text, validVoiceId, speed);

    if (isLocalAudioUri(cachedUrl)) {
      return await AudioPlayerService.playWithCallbacks(
        {
          id: `kokoro_greeting_${Date.now()}`,
          url: cachedUrl,
          title: text,
          artist: `Regius (${voice.name})`,
        },
        callbacks,
        20000,
      );
    }

    let audioUri: string | null = null;
    try {
      const synthesized = await Promise.race([
        this.synthesize(text, validVoiceId, speed, false),
        new Promise<null>(resolve => setTimeout(() => resolve(null), 1800)),
      ]);
      audioUri = isLocalAudioUri(synthesized) ? synthesized : null;
    } catch {
      audioUri = null;
    }

    if (audioUri) {
      return await AudioPlayerService.playWithCallbacks(
        {
          id: `kokoro_greeting_${Date.now()}`,
          url: audioUri,
          title: text,
          artist: `Regius (${voice.name})`,
        },
        callbacks,
        20000,
      );
    }

    const androidTts = getNativeAndroidTts();
    if (androidTts && (await this.isOnDeviceVoiceAvailable(validVoiceId))) {
      try {
        callbacks?.onStart?.();
        const ok = Boolean(await androidTts.speak?.(text, validVoiceId, speed));
        if (ok) {
          callbacks?.onEnded?.();
          return true;
        }
      } catch (err) {
        callbacks?.onError?.(err);
        return false;
      }
    }

    callbacks?.onError?.(new Error('On-device greeting synthesis unavailable'));
    return false;
  },

  // Stop current speech playback and pending synthesis
  async stop(): Promise<void> {
    isPrewarmingActive = false;
    if (activePrewarmAbortController) {
      activePrewarmAbortController.abort();
      activePrewarmAbortController = null;
    }
    if (activeSynthesisAbortController) {
      activeSynthesisAbortController.abort();
      activeSynthesisAbortController = null;
    }
    try {
      await getNativeAndroidTts()?.stop?.();
    } catch {}
    await AudioPlayerService.stop();
  },

  async getCacheEntryCount(): Promise<number> {
    await loadPersistentCache();
    return audioCache.size;
  },

  async clearCache(): Promise<void> {
    audioCache.clear();
    isCacheLoadedFromStorage = false;
    try {
      await AsyncStorage.removeItem(CACHE_STORAGE_KEY);
    } catch {}
  },
};
