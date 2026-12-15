export type VoiceMotifType =
  | 'headphones_bella'
  | 'drop_earrings_nicole'
  | 'baseball_cap_adam'
  | 'hoodie_collar_michael'
  | 'sunglasses_emma'
  | 'swept_hair_george'
  | 'crest_helmet_heart';

export interface VoiceVisualTheme {
  primaryAccent: string;
  secondaryAccent: string;
  motif: VoiceMotifType;
}

const DEFAULT_VOICE_THEME: VoiceVisualTheme = {
  primaryAccent: '#8383D6',
  secondaryAccent: '#A5A5F0',
  motif: 'drop_earrings_nicole',
};

/**
 * Portrait-derived visual treatments keyed by canonical Kokoro voice ID.
 * Each motif and palette is sampled from the shipped asset in src/Assets/Avatars.
 */
export const VOICE_VISUAL_THEMES: Record<string, VoiceVisualTheme> = {
  // Bella: oversized pink headphones with curved headband & cyan hinge LEDs
  af_bella: {
    primaryAccent: '#F458D6',
    secondaryAccent: '#38BDF8',
    motif: 'headphones_bella',
  },
  // Nicole: lavender-violet backdrop with long glowing cyan drop earrings
  af_nicole: {
    primaryAccent: '#9E7BF5',
    secondaryAccent: '#22D3EE',
    motif: 'drop_earrings_nicole',
  },
  // Adam: cobalt blue baseball cap with dark visor & cool-white edge light
  am_adam: {
    primaryAccent: '#3B6EF5',
    secondaryAccent: '#E2E8F0',
    motif: 'baseball_cap_adam',
  },
  // Michael: neon green hoodie collar with sky-blue backdrop edge light
  am_michael: {
    primaryAccent: '#65E83A',
    secondaryAccent: '#38BDF8',
    motif: 'hoodie_collar_michael',
  },
  // Emma: orchid-purple beret with gold pin & oversized dark sunglasses
  bf_emma: {
    primaryAccent: '#B845F5',
    secondaryAccent: '#F5C518',
    motif: 'sunglasses_emma',
  },
  // George: swept-back icy silver-blue hair crest on periwinkle backdrop
  bm_george: {
    primaryAccent: '#7C8CFF',
    secondaryAccent: '#BAE6FD',
    motif: 'swept_hair_george',
  },
  // Heart: electric-violet domed helmet with glowing cyan light bars
  af_heart: {
    primaryAccent: '#7C3AED',
    secondaryAccent: '#22D3EE',
    motif: 'crest_helmet_heart',
  },
};

export function getVoiceVisualTheme(kokoroVoiceId?: string): VoiceVisualTheme {
  if (!kokoroVoiceId) {
    return DEFAULT_VOICE_THEME;
  }
  return VOICE_VISUAL_THEMES[kokoroVoiceId] ?? DEFAULT_VOICE_THEME;
}
