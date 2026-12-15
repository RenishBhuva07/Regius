import { ImageSourcePropType } from 'react-native';

/**
 * Canonical portrait asset map keyed by Kokoro voice ID.
 * Uses 288x288 optimized local derivatives (for up to 96dp @ 3x)
 * while keeping full-size source masters in src/Assets/Avatars/*.png unbundled.
 */
export const VOICE_AVATAR_ASSETS: Record<string, ImageSourcePropType> = {
  af_bella: require('./optimized/Bella.png'),
  af_nicole: require('./optimized/Nicole.png'),
  am_adam: require('./optimized/Adam.png'),
  am_michael: require('./optimized/Michael.png'),
  bf_emma: require('./optimized/Emma.png'),
  bm_george: require('./optimized/George.png'),
  af_heart: require('./optimized/Heart.png'),
};

export function getVoiceAvatarSource(
  kokoroVoiceId?: string,
): ImageSourcePropType | null {
  if (!kokoroVoiceId) {
    return null;
  }
  return VOICE_AVATAR_ASSETS[kokoroVoiceId] ?? null;
}
