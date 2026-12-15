import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Dimensions,
  Easing,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LottieView from 'lottie-react-native';
import { Colors } from '../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';
import { Fonts } from '../Theme/fonts';
import { RegiusCoinIcon } from './RegiusCoinIcon';
import {
  COIN_ENTRANCE_TIMINGS,
  COIN_FLIP_SIZE,
  COIN_FLIP_TIMINGS,
  computeCoinEntranceStartY,
  createCoinEntranceAnimation,
  isRectVisibleOnScreen,
  measureViewInWindow,
  REGIUS_COIN_FLIP_ANIMATION,
} from './coinFlightHelpers';
import { formatCoins } from '../Services/Milestone/MilestoneService';
import {
  CoinRewardEvent,
  completeActiveCoinReward,
  getActiveProfileAnchor,
  setCoinRewardFlightPhase,
  subscribeCoinRewards,
} from '../Services/Milestone/CoinRewardFeedback';

const COIN_SIZE = COIN_FLIP_SIZE;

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

const REDUCE_FADE_IN_MS = 140;
const REDUCE_HOLD_MS = 720;
const REDUCE_FADE_OUT_MS = 200;

type OverlayPhase = 'entrance' | 'flip' | 'hold' | 'flight';

/**
 * App-level presentation-only overlay for confirmed Regius Coin awards.
 * Rises from below the screen with a single bounce at center, plays the 1s
 * horizontal crowned-R flip as the earned amount fades in beneath, holds
 * briefly, and arcs into the active circular Profile avatar (or fades locally
 * if no anchor is visible).
 */
export const CoinRewardOverlay: React.FC = () => {
  const [event, setEvent] = useState<CoinRewardEvent | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [phase, setPhase] = useState<OverlayPhase>('entrance');

  const coinOriginRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const activeEventIdRef = useRef<number | null>(null);
  const layoutFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const lottieFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const handoffDoneRef = useRef(false);
  const entranceStartedRef = useRef(false);
  const cancelledRef = useRef(false);
  const lastAnnouncedKeyRef = useRef<string>('');

  const overlayHeightRef = useRef<number | null>(null);
  const centerStageYRef = useRef<number | null>(null);
  const coinLayoutRef = useRef<{ y: number; height: number } | null>(null);

  const coinOpacity = useRef(new Animated.Value(0)).current;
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

  useEffect(() => {
    let mounted = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(enabled => {
        if (mounted) {
          setReduceMotion(Boolean(enabled));
        }
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      enabled => {
        if (mounted) {
          setReduceMotion(Boolean(enabled));
        }
      },
    );

    const unsubscribe = subscribeCoinRewards(nextEvent => {
      if (mounted) {
        setEvent(nextEvent);
      }
    });

    return () => {
      mounted = false;
      cancelledRef.current = true;
      sub?.remove?.();
      unsubscribe();
      clearTimers();
      activeAnimRef.current?.stop();
    };
  }, [clearTimers]);

  const startFlightOrFade = useCallback(async () => {
    if (cancelledRef.current || activeEventIdRef.current === null) {
      return;
    }
    const eventIdForFlight = activeEventIdRef.current;
    setCoinRewardFlightPhase(true);

    if (reduceMotion) {
      const fadeOut = Animated.parallel([
        Animated.timing(coinOpacity, {
          toValue: 0,
          duration: REDUCE_FADE_OUT_MS,
          useNativeDriver: true,
        }),
        Animated.timing(labelOpacity, {
          toValue: 0,
          duration: REDUCE_FADE_OUT_MS,
          useNativeDriver: true,
        }),
      ]);
      activeAnimRef.current = fadeOut;
      fadeOut.start(({ finished }) => {
        if (
          finished &&
          !cancelledRef.current &&
          activeEventIdRef.current === eventIdForFlight
        ) {
          completeActiveCoinReward();
        }
      });
      return;
    }

    const anchor = getActiveProfileAnchor();
    const [originRect, anchorRect] = await Promise.all([
      measureViewInWindow(coinOriginRef.current),
      anchor ? measureViewInWindow(anchor.ref.current) : Promise.resolve(null),
    ]);

    if (
      cancelledRef.current ||
      activeEventIdRef.current !== eventIdForFlight
    ) {
      return;
    }

    if (anchor && originRect && isRectVisibleOnScreen(anchorRect)) {
      const originX = originRect.x + originRect.width / 2;
      const originY = originRect.y + originRect.height / 2;
      const destX = anchorRect.x + anchorRect.width / 2;
      const destY = anchorRect.y + anchorRect.height / 2;
      const dx = destX - originX;
      const dy = destY - originY;

      // Smooth upward arc before landing in the avatar center
      const midX = dx * 0.45;
      const midY = Math.min(dy * 0.35, -ResponsivePixels.size28);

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
        // Stay nearly full-visibly opaque for 75% of flight, then shrink & fade into avatar
        Animated.timing(coinScale, {
          toValue: 0.28,
          duration: FLIGHT_DURATION_MS,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(Math.round(FLIGHT_DURATION_MS * 0.75)),
          Animated.timing(coinOpacity, {
            toValue: 0,
            duration: Math.round(FLIGHT_DURATION_MS * 0.25),
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]);

      activeAnimRef.current = flightAnim;
      flightAnim.start(({ finished }) => {
        if (
          finished &&
          !cancelledRef.current &&
          activeEventIdRef.current === eventIdForFlight
        ) {
          // Only pulse if this exact anchor is still active & registered
          if (getActiveProfileAnchor()?.id === anchor.id) {
            anchor.onPulse?.();
          }
          completeActiveCoinReward();
        }
      });
    } else {
      // Avatar anchor unavailable or offscreen: finish with a local center fade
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
        if (
          finished &&
          !cancelledRef.current &&
          activeEventIdRef.current === eventIdForFlight
        ) {
          completeActiveCoinReward();
        }
      });
    }
  }, [
    reduceMotion,
    coinOpacity,
    coinScale,
    coinTranslateX,
    coinTranslateY,
    labelOpacity,
  ]);

  const scheduleHold = useCallback(
    (delayMs: number) => {
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
      }
      holdTimerRef.current = setTimeout(() => {
        holdTimerRef.current = null;
        if (!cancelledRef.current) {
          startFlightOrFade();
        }
      }, delayMs);
    },
    [startFlightOrFade],
  );

  const handleLottieFinish = useCallback(() => {
    if (handoffDoneRef.current || cancelledRef.current) {
      return;
    }
    handoffDoneRef.current = true;
    if (lottieFallbackTimerRef.current) {
      clearTimeout(lottieFallbackTimerRef.current);
      lottieFallbackTimerRef.current = null;
    }
    // Seamless handoff to static RegiusCoinIcon in the exact final pose
    setPhase('hold');
    scheduleHold(HOLD_DURATION_MS);
  }, [scheduleHold]);

  const startFlipPhase = useCallback(() => {
    if (cancelledRef.current) {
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

    // Safety fallback if Lottie onAnimationFinish does not fire (e.g. Jest or playback error)
    lottieFallbackTimerRef.current = setTimeout(() => {
      handleLottieFinish();
    }, LOTTIE_FALLBACK_MS);
  }, [handleLottieFinish, labelOpacity]);

  const startEntrance = useCallback(() => {
    if (entranceStartedRef.current || cancelledRef.current) {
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
      if (finished && !cancelledRef.current) {
        startFlipPhase();
      }
    });
  }, [coinTranslateY, startFlipPhase]);

  const maybeStartEntranceFromLayout = useCallback(() => {
    if (
      event &&
      !reduceMotion &&
      !entranceStartedRef.current &&
      overlayHeightRef.current !== null &&
      centerStageYRef.current !== null &&
      coinLayoutRef.current !== null
    ) {
      startEntrance();
    }
  }, [event, reduceMotion, startEntrance]);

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
    if (!event) {
      cancelledRef.current = true;
      activeEventIdRef.current = null;
      entranceStartedRef.current = false;
      overlayHeightRef.current = null;
      centerStageYRef.current = null;
      coinLayoutRef.current = null;
      setCoinRewardFlightPhase(false);
      clearTimers();
      activeAnimRef.current?.stop();
      return;
    }

    cancelledRef.current = false;
    const isNewEvent = activeEventIdRef.current !== event.id;
    activeEventIdRef.current = event.id;

    // Announce earned amount once per distinct update
    const announceKey = `${event.id}:${event.amount}:${event.unlockedTier?.level ?? 0}`;
    if (lastAnnouncedKeyRef.current !== announceKey) {
      lastAnnouncedKeyRef.current = announceKey;
      const announcement = event.unlockedTier
        ? `Level ${event.unlockedTier.level} unlocked, ${event.unlockedTier.title}. Earned ${formatCoins(event.amount)}.`
        : `Earned ${formatCoins(event.amount)}. ${event.title}.`;
      AccessibilityInfo.announceForAccessibility?.(announcement);
    }

    if (!isNewEvent) {
      // Coalesced while ascending, flipping, or holding: extend hold if already holding,
      // and never restart the entrance bounce or create another overlay.
      if (holdTimerRef.current) {
        scheduleHold(HOLD_DURATION_MS);
      }
      return;
    }

    // Reset state for a fresh event
    clearTimers();
    activeAnimRef.current?.stop();
    setCoinRewardFlightPhase(false);
    handoffDoneRef.current = false;
    entranceStartedRef.current = false;

    coinTranslateX.setValue(0);
    coinScale.setValue(1);
    coinOpacity.setValue(1);
    labelOpacity.setValue(0);

    if (reduceMotion) {
      setPhase('hold');
      coinTranslateY.setValue(0);
      coinOpacity.setValue(0);

      const fadeIn = Animated.parallel([
        Animated.timing(coinOpacity, {
          toValue: 1,
          duration: REDUCE_FADE_IN_MS,
          useNativeDriver: true,
        }),
        Animated.timing(labelOpacity, {
          toValue: 1,
          duration: REDUCE_FADE_IN_MS,
          useNativeDriver: true,
        }),
      ]);
      activeAnimRef.current = fadeIn;
      fadeIn.start(({ finished }) => {
        if (finished && !cancelledRef.current) {
          scheduleHold(REDUCE_HOLD_MS);
        }
      });
    } else {
      setPhase('entrance');
      coinTranslateY.setValue(Dimensions.get('window').height);

      if (
        overlayHeightRef.current !== null &&
        centerStageYRef.current !== null &&
        coinLayoutRef.current !== null
      ) {
        startEntrance();
      } else {
        layoutFallbackTimerRef.current = setTimeout(() => {
          startEntrance();
        }, LAYOUT_FALLBACK_MS);
      }
    }
  }, [
    event,
    reduceMotion,
    clearTimers,
    scheduleHold,
    startEntrance,
    coinOpacity,
    coinScale,
    coinTranslateX,
    coinTranslateY,
    labelOpacity,
  ]);

  if (!event) {
    return null;
  }

  return (
    <View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      onLayout={handleOverlayLayout}
      style={styles.overlay}
    >
      <View style={styles.centerStage} onLayout={handleCenterStageLayout}>
        {/* Measured coin origin container */}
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
          {phase === 'flip' && !reduceMotion ? (
            <LottieView
              key={`coin-flip-${event.id}`}
              source={REGIUS_COIN_FLIP_ANIMATION}
              autoPlay
              loop={false}
              resizeMode="contain"
              onAnimationFinish={handleLottieFinish}
              style={styles.lottieCoin}
            />
          ) : (
            <RegiusCoinIcon
              size={COIN_SIZE}
              variant="detailed"
              decorative
            />
          )}
        </Animated.View>

        {/* Stationary award label (+N Coins) with opaque charcoal backing */}
        <Animated.View
          style={[
            styles.labelContainer,
            {
              opacity: labelOpacity,
            },
          ]}
        >
          <View style={styles.awardBackdrop}>
            <Text style={styles.awardText}>{`+${formatCoins(event.amount)}`}</Text>
            {event.unlockedTier && (
              <>
                <Text style={styles.rankUpText}>
                  {`Level ${event.unlockedTier.level} Unlocked · ${event.unlockedTier.title}`}
                </Text>
                {event.unlockedTier.promotionMessage ? (
                  <Text style={styles.rankUpPromoText}>
                    {event.unlockedTier.promotionMessage}
                  </Text>
                ) : null}
              </>
            )}
          </View>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    elevation: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ResponsivePixels.size24,
  },
  coinShadowWrap: {
    width: COIN_SIZE,
    height: COIN_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 6,
  },
  lottieCoin: {
    width: COIN_SIZE,
    height: COIN_SIZE,
  },
  labelContainer: {
    marginTop: ResponsivePixels.size14,
    alignItems: 'center',
    maxWidth: ResponsivePixels.size280,
  },
  awardBackdrop: {
    backgroundColor: Colors.NeroBlack,
    borderRadius: ResponsivePixels.size12,
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size6,
    alignItems: 'center',
    gap: ResponsivePixels.size2,
  },
  awardText: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size18,
    color: Colors.Yellow100,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  rankUpText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.CreamBackground,
    textAlign: 'center',
  },
  rankUpPromoText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size10_5,
    color: Colors.Yellow100,
    textAlign: 'center',
  },
});
