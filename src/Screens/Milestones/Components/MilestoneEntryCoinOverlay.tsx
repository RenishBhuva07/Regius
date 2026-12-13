import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';
import { Colors } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Fonts } from '../../../Theme/fonts';
import { RegiusCoinIcon } from '../../../Common/RegiusCoinIcon';
import {
  COIN_ENTRANCE_TIMINGS,
  COIN_FLIP_SIZE,
  COIN_FLIP_TIMINGS,
  computeCoinEntranceStartY,
  createCoinEntranceAnimation,
  isRectVisibleOnScreen,
  measureViewInWindow,
  REGIUS_COIN_FLIP_ANIMATION,
} from '../../../Common/coinFlightHelpers';

const {
  LOTTIE_FALLBACK_MS,
  HOLD_DURATION_MS,
  FLIGHT_DURATION_MS,
  LOCAL_FADE_DURATION_MS,
} = COIN_FLIP_TIMINGS;

const {
  LABEL_FADE_IN_MS,
  LABEL_FADE_OUT_MS,
  LAYOUT_FALLBACK_MS,
} = COIN_ENTRANCE_TIMINGS;

type OverlayPhase = 'entrance' | 'flip' | 'hold' | 'flight';

export interface MilestoneEntryCoinOverlayProps {
  visible: boolean;
  amount: number;
  targetRef: React.RefObject<any>;
  scrollOffsetY: number;
  onArrive: () => void;
  onSettle: () => void;
}

/**
 * Presentation-only entry celebration overlay for Milestones & Unlocks.
 * Rises from below the screen with a single bounce at center, plays the 1s
 * horizontal crowned-R flip as the balance fades in beneath, then arcs into
 * the hero's top-right coin slot.
 */
export const MilestoneEntryCoinOverlay: React.FC<
  MilestoneEntryCoinOverlayProps
> = ({ visible, amount, targetRef, scrollOffsetY, onArrive, onSettle }) => {
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<OverlayPhase>('entrance');

  const coinOriginRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const layoutFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const lottieFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const handoffDoneRef = useRef(false);
  const isFlyingRef = useRef(false);
  const flightStartScrollYRef = useRef<number | null>(null);
  const scrollOffsetYRef = useRef(scrollOffsetY);
  scrollOffsetYRef.current = scrollOffsetY;
  const settledRef = useRef(false);
  const cancelledRef = useRef(false);
  const entranceStartedRef = useRef(false);

  const overlayHeightRef = useRef<number | null>(null);
  const centerStageYRef = useRef<number | null>(null);
  const coinLayoutRef = useRef<{ y: number; height: number } | null>(null);

  const coinOpacity = useRef(new Animated.Value(1)).current;
  const coinScale = useRef(new Animated.Value(1)).current;
  const coinTranslateX = useRef(new Animated.Value(0)).current;
  const coinTranslateY = useRef(
    new Animated.Value(Dimensions.get('window').height),
  ).current;
  const labelOpacity = useRef(new Animated.Value(0)).current;

  const clearTimers = useCallback(() => {
    if (layoutFallbackTimerRef.current) {
      clearTimeout(layoutFallbackTimerRef.current);
      layoutFallbackTimerRef.current = null;
    }
    if (lottieFallbackTimerRef.current) {
      clearTimeout(lottieFallbackTimerRef.current);
      lottieFallbackTimerRef.current = null;
    }
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const finishOnce = useCallback(
    (arrivedAtTarget: boolean) => {
      if (settledRef.current || cancelledRef.current) {
        return;
      }
      settledRef.current = true;
      isFlyingRef.current = false;
      flightStartScrollYRef.current = null;
      if (arrivedAtTarget) {
        onArrive();
      } else {
        onSettle();
      }
    },
    [onArrive, onSettle],
  );

  const runLocalFade = useCallback(() => {
    if (settledRef.current || cancelledRef.current) {
      return;
    }
    isFlyingRef.current = false;
    activeAnimRef.current?.stop();
    const localFade = Animated.parallel([
      Animated.timing(labelOpacity, {
        toValue: 0,
        duration: LOCAL_FADE_DURATION_MS,
        useNativeDriver: true,
      }),
      Animated.timing(coinOpacity, {
        toValue: 0,
        duration: LOCAL_FADE_DURATION_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(coinScale, {
        toValue: 0.92,
        duration: LOCAL_FADE_DURATION_MS,
        useNativeDriver: true,
      }),
    ]);
    activeAnimRef.current = localFade;
    localFade.start(({ finished }) => {
      if (finished && !cancelledRef.current) {
        finishOnce(false);
      }
    });
  }, [coinOpacity, coinScale, finishOnce, labelOpacity]);

  // Abort flight cleanly if user scrolls the hero out of alignment during flight
  useEffect(() => {
    if (
      !visible ||
      !isFlyingRef.current ||
      flightStartScrollYRef.current === null
    ) {
      return;
    }
    if (Math.abs(scrollOffsetY - flightStartScrollYRef.current) > 12) {
      runLocalFade();
    }
  }, [visible, scrollOffsetY, runLocalFade]);

  const startFlightOrFade = useCallback(async () => {
    if (settledRef.current || cancelledRef.current) {
      return;
    }

    const [originRect, destRect] = await Promise.all([
      measureViewInWindow(coinOriginRef.current),
      measureViewInWindow(targetRef.current),
    ]);

    if (settledRef.current || cancelledRef.current) {
      return;
    }

    if (originRect && isRectVisibleOnScreen(destRect)) {
      const originX = originRect.x + originRect.width / 2;
      const originY = originRect.y + originRect.height / 2;
      const destX = destRect.x + destRect.width / 2;
      const destY = destRect.y + destRect.height / 2;
      const dx = destX - originX;
      const dy = destY - originY;

      const targetScale = Math.max(
        0.25,
        Math.min(1, destRect.width / originRect.width),
      );

      // Smooth upward arc before landing in the hero coin center
      const midX = dx * 0.45;
      const midY = Math.min(dy * 0.35, -ResponsivePixels.size28);

      isFlyingRef.current = true;
      flightStartScrollYRef.current = scrollOffsetYRef.current;
      setPhase('flight');

      const flightAnim = Animated.parallel([
        Animated.timing(labelOpacity, {
          toValue: 0,
          duration: LABEL_FADE_OUT_MS,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(coinTranslateX, {
            toValue: midX,
            duration: Math.round(FLIGHT_DURATION_MS * 0.42),
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(coinTranslateX, {
            toValue: dx,
            duration: Math.round(FLIGHT_DURATION_MS * 0.58),
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(coinTranslateY, {
            toValue: midY,
            duration: Math.round(FLIGHT_DURATION_MS * 0.42),
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(coinTranslateY, {
            toValue: dy,
            duration: Math.round(FLIGHT_DURATION_MS * 0.58),
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(coinScale, {
          toValue: targetScale,
          duration: FLIGHT_DURATION_MS,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);

      activeAnimRef.current = flightAnim;
      flightAnim.start(({ finished }) => {
        if (finished && !cancelledRef.current) {
          finishOnce(true);
        }
      });
    } else {
      runLocalFade();
    }
  }, [
    targetRef,
    coinScale,
    coinTranslateX,
    coinTranslateY,
    labelOpacity,
    finishOnce,
    runLocalFade,
  ]);

  const handleLottieFinish = useCallback(() => {
    if (handoffDoneRef.current || settledRef.current || cancelledRef.current) {
      return;
    }
    handoffDoneRef.current = true;
    if (lottieFallbackTimerRef.current) {
      clearTimeout(lottieFallbackTimerRef.current);
      lottieFallbackTimerRef.current = null;
    }
    setPhase('hold');
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null;
      if (!cancelledRef.current && !settledRef.current) {
        startFlightOrFade();
      }
    }, HOLD_DURATION_MS);
  }, [startFlightOrFade]);

  const startFlipPhase = useCallback(() => {
    if (settledRef.current || cancelledRef.current) {
      return;
    }
    setPhase('flip');
    const labelFadeIn = Animated.timing(labelOpacity, {
      toValue: 1,
      duration: LABEL_FADE_IN_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    activeAnimRef.current = labelFadeIn;
    labelFadeIn.start();

    lottieFallbackTimerRef.current = setTimeout(() => {
      handleLottieFinish();
    }, LOTTIE_FALLBACK_MS);
  }, [handleLottieFinish, labelOpacity]);

  const startEntrance = useCallback(() => {
    if (
      entranceStartedRef.current ||
      settledRef.current ||
      cancelledRef.current
    ) {
      return;
    }
    entranceStartedRef.current = true;
    if (layoutFallbackTimerRef.current) {
      clearTimeout(layoutFallbackTimerRef.current);
      layoutFallbackTimerRef.current = null;
    }

    const startY = computeCoinEntranceStartY(
      overlayHeightRef.current,
      centerStageYRef.current,
      coinLayoutRef.current,
    );

    const entranceAnim = createCoinEntranceAnimation(coinTranslateY, startY);

    activeAnimRef.current = entranceAnim;
    entranceAnim.start(({ finished }) => {
      if (finished && !cancelledRef.current && !settledRef.current) {
        startFlipPhase();
      }
    });
  }, [coinTranslateY, startFlipPhase]);

  const maybeStartEntranceFromLayout = useCallback(() => {
    if (
      visible &&
      !entranceStartedRef.current &&
      overlayHeightRef.current !== null &&
      centerStageYRef.current !== null &&
      coinLayoutRef.current !== null
    ) {
      startEntrance();
    }
  }, [visible, startEntrance]);

  const handleOverlayLayout = useCallback(
    (e: LayoutChangeEvent) => {
      overlayHeightRef.current = e.nativeEvent.layout.height;
      maybeStartEntranceFromLayout();
    },
    [maybeStartEntranceFromLayout],
  );

  const handleCenterStageLayout = useCallback(
    (e: LayoutChangeEvent) => {
      centerStageYRef.current = e.nativeEvent.layout.y;
      maybeStartEntranceFromLayout();
    },
    [maybeStartEntranceFromLayout],
  );

  const handleCoinLayout = useCallback(
    (e: LayoutChangeEvent) => {
      coinLayoutRef.current = {
        y: e.nativeEvent.layout.y,
        height: e.nativeEvent.layout.height,
      };
      maybeStartEntranceFromLayout();
    },
    [maybeStartEntranceFromLayout],
  );

  useEffect(() => {
    if (!visible) {
      cancelledRef.current = true;
      settledRef.current = true;
      entranceStartedRef.current = false;
      clearTimers();
      activeAnimRef.current?.stop();
      isFlyingRef.current = false;
      flightStartScrollYRef.current = null;
      return;
    }

    cancelledRef.current = false;
    settledRef.current = false;
    handoffDoneRef.current = false;
    isFlyingRef.current = false;
    flightStartScrollYRef.current = null;
    entranceStartedRef.current = false;
    overlayHeightRef.current = null;
    centerStageYRef.current = null;
    coinLayoutRef.current = null;
    setPhase('entrance');

    coinTranslateX.setValue(0);
    coinTranslateY.setValue(Dimensions.get('window').height);
    coinScale.setValue(1);
    coinOpacity.setValue(1);
    labelOpacity.setValue(0);

    layoutFallbackTimerRef.current = setTimeout(() => {
      startEntrance();
    }, LAYOUT_FALLBACK_MS);

    return () => {
      cancelledRef.current = true;
      settledRef.current = true;
      clearTimers();
      activeAnimRef.current?.stop();
    };
  }, [
    visible,
    clearTimers,
    startEntrance,
    coinOpacity,
    coinScale,
    coinTranslateX,
    coinTranslateY,
    labelOpacity,
  ]);

  if (!visible) {
    return null;
  }

  const safeAmount = Number.isFinite(amount)
    ? Math.max(0, Math.round(amount))
    : 0;

  return (
    <View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      onLayout={handleOverlayLayout}
      style={[
        styles.overlay,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <View style={styles.centerStage} onLayout={handleCenterStageLayout}>
        <Animated.View
          ref={coinOriginRef}
          collapsable={false}
          onLayout={handleCoinLayout}
          style={[
            styles.coinShadowWrap,
            {
              opacity: coinOpacity,
              transform: [
                { translateX: coinTranslateX },
                { translateY: coinTranslateY },
                { scale: coinScale },
              ],
            },
          ]}
        >
          {phase === 'flip' ? (
            <LottieView
              source={REGIUS_COIN_FLIP_ANIMATION}
              autoPlay
              loop={false}
              resizeMode="contain"
              onAnimationFinish={handleLottieFinish}
              style={styles.lottieCoin}
            />
          ) : (
            <RegiusCoinIcon
              size={COIN_FLIP_SIZE}
              variant="detailed"
              decorative
            />
          )}
        </Animated.View>

        <Animated.View
          style={[
            styles.labelContainer,
            {
              opacity: labelOpacity,
            },
          ]}
        >
          <View style={styles.awardBackdrop}>
            <Text style={styles.awardText}>
              {safeAmount.toLocaleString()}
            </Text>
          </View>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    elevation: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ResponsivePixels.size24,
  },
  coinShadowWrap: {
    width: COIN_FLIP_SIZE,
    height: COIN_FLIP_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 6,
  },
  lottieCoin: {
    width: COIN_FLIP_SIZE,
    height: COIN_FLIP_SIZE,
  },
  labelContainer: {
    marginTop: ResponsivePixels.size14,
    alignItems: 'center',
  },
  awardBackdrop: {
    backgroundColor: Colors.NeroBlack,
    borderRadius: ResponsivePixels.size12,
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size6,
    alignItems: 'center',
  },
  awardText: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size20,
    color: Colors.Yellow100,
    letterSpacing: 0.2,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
