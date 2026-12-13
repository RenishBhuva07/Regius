import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import { registerProfileAnchor } from '../Services/Milestone/CoinRewardFeedback';

/**
 * Shared Profile badge anchor registration and restrained arrival pulse
 * for tab headers (DashboardHeader and ScreenHeader).
 * Tracks navigation focus so backgrounded tabs never act as stale targets.
 */
export function useProfileCoinAnchor(anchorId: string, enabled = true) {
  const anchorRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const pulseScale = useRef(new Animated.Value(1)).current;
  const reduceMotionRef = useRef(false);
  const pulseAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const navigation = useContext(NavigationContext) as any;
  const [isFocused, setIsFocused] = useState<boolean>(() =>
    typeof navigation?.isFocused === 'function' ? navigation.isFocused() : true,
  );

  useEffect(() => {
    if (!navigation?.addListener) {
      return;
    }
    if (typeof navigation.isFocused === 'function') {
      setIsFocused(navigation.isFocused());
    }
    const unsubFocus = navigation.addListener('focus', () => setIsFocused(true));
    const unsubBlur = navigation.addListener('blur', () => setIsFocused(false));
    return () => {
      if (typeof unsubFocus === 'function') unsubFocus();
      if (typeof unsubBlur === 'function') unsubBlur();
    };
  }, [navigation]);

  useEffect(() => {
    let mounted = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(val => {
        if (mounted) {
          reduceMotionRef.current = Boolean(val);
        }
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      val => {
        if (mounted) {
          reduceMotionRef.current = Boolean(val);
        }
      },
    );
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  const triggerPulse = useCallback(() => {
    if (reduceMotionRef.current) {
      return;
    }
    pulseAnimRef.current?.stop();
    pulseScale.setValue(1);
    const anim = Animated.sequence([
      Animated.timing(pulseScale, {
        toValue: 1.15,
        duration: 110,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(pulseScale, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    pulseAnimRef.current = anim;
    anim.start();
  }, [pulseScale]);

  useEffect(() => {
    if (!enabled || !isFocused) {
      return;
    }
    const unregister = registerProfileAnchor(anchorId, anchorRef, triggerPulse);
    return () => {
      unregister();
      pulseAnimRef.current?.stop();
    };
  }, [anchorId, enabled, isFocused, triggerPulse]);

  return { anchorRef, pulseScale };
}
