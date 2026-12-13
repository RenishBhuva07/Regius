import { Animated, Dimensions, Easing } from 'react-native';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';

export const REGIUS_COIN_FLIP_ANIMATION = require('../Assets/JsonAnimations/RegiusCoinFlip.json');

export const COIN_FLIP_SIZE = ResponsivePixels.scale(112);

export const COIN_FLIP_TIMINGS = {
  LOTTIE_FALLBACK_MS: 1150,
  HOLD_DURATION_MS: 220,
  FLIGHT_DURATION_MS: 480,
  LOCAL_FADE_DURATION_MS: 240,
} as const;

export const COIN_ENTRANCE_TIMINGS = {
  RISE_MS: 230,
  REBOUND_MS: 110,
  SETTLE_MS: 90,
  LABEL_FADE_IN_MS: 150,
  LABEL_FADE_OUT_MS: 150,
  LAYOUT_FALLBACK_MS: 50,
} as const;

export const COIN_ENTRANCE_OVERSHOOT_DP = ResponsivePixels.scale(12);
export const COIN_ENTRANCE_REBOUND_DP = ResponsivePixels.scale(4);

export function computeCoinEntranceStartY(
  overlayHeight: number | null,
  centerStageY: number | null,
  coinLayout: { y: number; height: number } | null,
): number {
  const resolvedOverlayH = overlayHeight ?? Dimensions.get('window').height;
  const coinHeight = coinLayout?.height ?? COIN_FLIP_SIZE;
  const coinCenterY =
    centerStageY !== null && coinLayout !== null
      ? centerStageY + coinLayout.y + coinHeight / 2
      : resolvedOverlayH / 2 - ResponsivePixels.size24;
  return (
    resolvedOverlayH - coinCenterY + coinHeight / 2 + ResponsivePixels.size12
  );
}

export function createCoinEntranceAnimation(
  coinTranslateY: Animated.Value,
  startY: number,
): Animated.CompositeAnimation {
  coinTranslateY.setValue(startY);
  return Animated.sequence([
    Animated.timing(coinTranslateY, {
      toValue: -COIN_ENTRANCE_OVERSHOOT_DP,
      duration: COIN_ENTRANCE_TIMINGS.RISE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),
    Animated.timing(coinTranslateY, {
      toValue: COIN_ENTRANCE_REBOUND_DP,
      duration: COIN_ENTRANCE_TIMINGS.REBOUND_MS,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }),
    Animated.timing(coinTranslateY, {
      toValue: 0,
      duration: COIN_ENTRANCE_TIMINGS.SETTLE_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }),
  ]);
}

export interface MeasuredRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function measureViewInWindow(view: any): Promise<MeasuredRect | null> {
  return new Promise(resolve => {
    if (!view || typeof view.measureInWindow !== 'function') {
      resolve(null);
      return;
    }
    let settled = false;
    const finish = (rect: MeasuredRect | null) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve(rect);
    };
    const timer = setTimeout(() => finish(null), 250);
    try {
      view.measureInWindow(
        (x: number, y: number, width: number, height: number) => {
          if (
            Number.isFinite(x) &&
            Number.isFinite(y) &&
            Number.isFinite(width) &&
            Number.isFinite(height) &&
            width > 0 &&
            height > 0
          ) {
            finish({ x, y, width, height });
          } else {
            finish(null);
          }
        },
      );
    } catch {
      finish(null);
    }
  });
}

export function isRectVisibleOnScreen(
  rect: MeasuredRect | null,
): rect is MeasuredRect {
  if (!rect) {
    return false;
  }
  const { width: winW, height: winH } = Dimensions.get('window');
  return (
    rect.x >= -2 &&
    rect.y >= -2 &&
    rect.x + rect.width <= winW + 2 &&
    rect.y + rect.height <= winH + 2
  );
}
