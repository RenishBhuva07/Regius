import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Mic } from 'lucide-react-native';

import { getVoiceAvatarSource } from '../../../../Assets/Avatars';
import { Colors } from '../../../../Assets/StyleUtilities/Colors';

export interface VoiceAvatarProps {
  kokoroVoiceId: string;
  size: number;
  ringColor: string;
  ringWidth?: number;
  fallbackBgColor: string;
  fallbackIconColor: string;
  isSpeaking?: boolean;
  speakingPrimaryColor?: string;
  speakingSecondaryColor?: string;
  reduceMotion?: boolean;
}

export const VoiceAvatar: React.FC<VoiceAvatarProps> = React.memo(
  ({
    kokoroVoiceId,
    size,
    ringColor,
    ringWidth = 2,
    fallbackBgColor,
    fallbackIconColor,
    isSpeaking = false,
    speakingPrimaryColor,
    speakingSecondaryColor,
    reduceMotion = false,
  }) => {
    const [hasLoadError, setHasLoadError] = useState(false);
    const source = getVoiceAvatarSource(kokoroVoiceId);

    const pulseA = useRef(new Animated.Value(0)).current;
    const pulseB = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      setHasLoadError(false);
    }, [kokoroVoiceId]);

    useEffect(() => {
      if (!isSpeaking || reduceMotion) {
        pulseA.setValue(0);
        pulseB.setValue(0);
        return;
      }

      const loopA = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseA, {
            toValue: 1,
            duration: 540,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseA, {
            toValue: 0,
            duration: 620,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );

      const loopB = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseB, {
            toValue: 1,
            duration: 760,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseB, {
            toValue: 0,
            duration: 680,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );

      loopA.start();
      loopB.start();

      return () => {
        loopA.stop();
        loopB.stop();
      };
    }, [isSpeaking, reduceMotion, pulseA, pulseB]);

    const auraMargin = Math.max(6, Math.round(size * 0.08));
    const totalSize = size + auraMargin * 2;
    const outerRadius = size / 2;
    const innerSize = Math.max(0, size - ringWidth * 2);
    const innerRadius = innerSize / 2;
    const showFallback = !source || hasLoadError;

    const primaryAuraColor = speakingPrimaryColor || ringColor;
    const secondaryAuraColor = speakingSecondaryColor || primaryAuraColor;

    const scaleA = pulseA.interpolate({
      inputRange: [0, 1],
      outputRange: [0.98, 1.05],
    });
    const opacityA = pulseA.interpolate({
      inputRange: [0, 1],
      outputRange: [0.45, 0.95],
    });

    const scaleB = pulseB.interpolate({
      inputRange: [0, 1],
      outputRange: [1.0, 1.09],
    });
    const opacityB = pulseB.interpolate({
      inputRange: [0, 1],
      outputRange: [0.25, 0.72],
    });

    const svgCenter = totalSize / 2;
    const arcRadius = size / 2 + auraMargin * 0.55;

    const renderSpeakingArcs = (color: string, strokeWidth: number) => (
      <Svg width={totalSize} height={totalSize}>
        <Path
          d={`M ${svgCenter - arcRadius * 0.78} ${svgCenter - arcRadius * 0.62} A ${arcRadius} ${arcRadius} 0 0 0 ${svgCenter - arcRadius * 0.78} ${svgCenter + arcRadius * 0.62}`}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={`M ${svgCenter + arcRadius * 0.78} ${svgCenter - arcRadius * 0.62} A ${arcRadius} ${arcRadius} 0 0 1 ${svgCenter + arcRadius * 0.78} ${svgCenter + arcRadius * 0.62}`}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    );

    return (
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.auraContainer,
          { width: totalSize, height: totalSize },
        ]}
      >
        {isSpeaking && reduceMotion && (
          <View
            pointerEvents="none"
            style={[
              styles.auraLayer,
              { width: totalSize, height: totalSize, opacity: 0.9 },
            ]}
          >
            {renderSpeakingArcs(primaryAuraColor, 2.5)}
          </View>
        )}

        {isSpeaking && !reduceMotion && (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.auraLayer,
                {
                  width: totalSize,
                  height: totalSize,
                  opacity: opacityB,
                  transform: [{ scale: scaleB }],
                },
              ]}
            >
              {renderSpeakingArcs(secondaryAuraColor, 1.75)}
            </Animated.View>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.auraLayer,
                {
                  width: totalSize,
                  height: totalSize,
                  opacity: opacityA,
                  transform: [{ scale: scaleA }],
                },
              ]}
            >
              {renderSpeakingArcs(primaryAuraColor, 2.5)}
            </Animated.View>
          </>
        )}

        <View
          style={[
            styles.ringFrame,
            {
              width: size,
              height: size,
              borderRadius: outerRadius,
              borderWidth: isSpeaking ? ringWidth + 0.5 : ringWidth,
              borderColor: isSpeaking ? primaryAuraColor : ringColor,
              backgroundColor: showFallback ? fallbackBgColor : Colors.NeroBlack,
            },
          ]}
        >
          {showFallback ? (
            <Mic
              size={Math.round(size * 0.42)}
              color={fallbackIconColor}
              strokeWidth={2.2}
            />
          ) : (
            <Image
              source={source}
              resizeMode="cover"
              onError={() => setHasLoadError(true)}
              accessible={false}
              importantForAccessibility="no"
              style={{
                width: innerSize,
                height: innerSize,
                borderRadius: innerRadius,
              }}
            />
          )}
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  auraContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  auraLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

export default VoiceAvatar;
