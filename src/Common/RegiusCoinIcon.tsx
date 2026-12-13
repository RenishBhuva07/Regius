import React, { useEffect, useId, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View, ViewStyle } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { Colors } from '../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';

export interface RegiusCoinIconProps {
  size?: number;
  variant?: 'auto' | 'compact' | 'detailed';
  decorative?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

/**
 * Reusable branded Regius Coin emblem:
 * broad raised gold rim with champagne highlight and amber-bronze lower edge,
 * three-point crown above an embossed capital R.
 */
export const RegiusCoinIcon: React.FC<RegiusCoinIconProps> = React.memo(
  ({
    size = ResponsivePixels.size18,
    variant = 'auto',
    decorative = true,
    accessibilityLabel,
    style,
  }) => {
    const uid = useId().replace(/:/g, '');
    const isDetailed =
      variant === 'detailed' || (variant === 'auto' && size > 20);

    const rimGradId = `rcRim_${uid}`;
    const faceGradId = `rcFace_${uid}`;

    const a11yProps = decorative
      ? {
          accessible: false,
          importantForAccessibility: 'no-hide-descendants' as const,
          accessibilityElementsHidden: true,
        }
      : {
          accessible: true,
          accessibilityRole: 'image' as const,
          accessibilityLabel: accessibilityLabel || 'Regius Coin',
        };

    // Centered, well-proportioned 3-point crown + capital R emblem with breathing room inside rim
    const crownPath =
      'M11.6 11.5 L12.6 7.8 L14.6 9.6 L16 7.3 L17.4 9.6 L19.4 7.8 L20.4 11.5 Z';
    const rLetterPath =
      'M12.5 13.1 H16.9 C18.9 13.1 20.2 14.2 20.2 16.0 C20.2 17.4 19.3 18.4 17.8 18.8 L20.4 23.3 H17.8 L15.5 19.1 H14.7 V23.3 H12.5 Z M14.7 15.0 V17.2 H16.7 C17.5 17.2 18.0 16.7 18.0 16.1 C18.0 15.4 17.5 15.0 16.7 15.0 Z';

    const sheenGradId = `rcSheen_${uid}`;

    return (
      <View
        {...a11yProps}
        style={[
          {
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
          },
          style,
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Defs>
            <LinearGradient id={rimGradId} x1="18%" y1="4%" x2="82%" y2="96%">
              <Stop offset="0%" stopColor={Colors.Yellow100} />
              <Stop offset="28%" stopColor={Colors.AccentYellow} />
              <Stop offset="76%" stopColor={Colors.HabitBurnishedAmber} />
              <Stop offset="100%" stopColor={Colors.Amber800} />
            </LinearGradient>
            <LinearGradient id={faceGradId} x1="20%" y1="12%" x2="80%" y2="92%">
              <Stop offset="0%" stopColor={Colors.SvgGoldSheenLight} />
              <Stop offset="52%" stopColor={Colors.AccentYellow} />
              <Stop offset="100%" stopColor={Colors.SolarGoldStroke} />
            </LinearGradient>
            <LinearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={Colors.Yellow100} stopOpacity="0.34" />
              <Stop offset="45%" stopColor={Colors.Yellow100} stopOpacity="0.06" />
              <Stop offset="100%" stopColor={Colors.Amber800} stopOpacity="0.12" />
            </LinearGradient>
          </Defs>

          {/* Layer 1: Deeper amber-bronze sidewall for 3D minted thickness */}
          <Circle cx="16.4" cy="17.3" r="14.0" fill={Colors.Amber900} />
          <Circle cx="16.2" cy="16.9" r="14.0" fill={Colors.SvgAntiqueBronze} />

          {/* Subtle restrained edge ridges on lower sidewall when detailed */}
          {isDetailed && (
            <Path
              d="M5.4 22.8 A14.0 14.0 0 0 0 26.6 22.8"
              fill="none"
              stroke={Colors.Amber700}
              strokeWidth={1.1}
              strokeDasharray="1.4 1.6"
              strokeLinecap="round"
            />
          )}

          {/* Layer 2: Broad beveled rim with champagne upper highlight */}
          <Circle cx="16" cy="15.7" r="14.0" fill={`url(#${rimGradId})`} />

          {/* Layer 3: Lightly shaded warm gold face (single clean recess, no target rings) */}
          <Circle
            cx="16"
            cy="15.7"
            r="10.8"
            fill={`url(#${faceGradId})`}
            stroke={Colors.Amber700}
            strokeOpacity={0.65}
            strokeWidth={isDetailed ? 0.9 : 0.8}
          />

          {/* Contained metallic sheen within face silhouette */}
          {isDetailed && (
            <Circle cx="16" cy="15.7" r="10.5" fill={`url(#${sheenGradId})`} />
          )}

          {/* Upper champagne highlight & opposite amber-bronze shade for embossed relief */}
          <Path
            d={crownPath}
            fill={Colors.Yellow100}
            opacity={0.78}
            transform="translate(-0.2, -0.45)"
          />
          <Path
            d={rLetterPath}
            fill={Colors.Yellow100}
            fillRule="evenodd"
            opacity={0.78}
            transform="translate(-0.2, -0.45)"
          />
          <Path
            d={crownPath}
            fill={Colors.Amber800}
            opacity={0.45}
            transform="translate(0.25, 0.55)"
          />
          <Path
            d={rLetterPath}
            fill={Colors.Amber800}
            fillRule="evenodd"
            opacity={0.45}
            transform="translate(0.25, 0.55)"
          />

          {/* Main raised warm bronze-gold crown & capital R */}
          <Path d={crownPath} fill={Colors.Amber900} />
          <Path d={rLetterPath} fill={Colors.Amber900} fillRule="evenodd" />
        </Svg>
      </View>
    );
  },
);

export interface RegiusCoinReverseFaceProps {
  size?: number;
  style?: ViewStyle;
}

/**
 * Minted reverse face of the Regius Coin for 360-degree flip animations:
 * matching gold rim and face with a centered sovereign crown crest.
 */
export const RegiusCoinReverseFace: React.FC<RegiusCoinReverseFaceProps> =
  React.memo(({ size = ResponsivePixels.size18, style }) => {
    const uid = useId().replace(/:/g, '');
    const rimGradId = `rcRevRim_${uid}`;
    const faceGradId = `rcRevFace_${uid}`;

    const crownCrestPath =
      'M9.2 18.8 L10.6 11.8 L13.8 14.8 L16 10.6 L18.2 14.8 L21.4 11.8 L22.8 18.8 Z';

    return (
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={[
          {
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
          },
          style,
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Defs>
            <LinearGradient id={rimGradId} x1="18%" y1="4%" x2="82%" y2="96%">
              <Stop offset="0%" stopColor={Colors.Yellow100} />
              <Stop offset="28%" stopColor={Colors.AccentYellow} />
              <Stop offset="76%" stopColor={Colors.HabitBurnishedAmber} />
              <Stop offset="100%" stopColor={Colors.Amber800} />
            </LinearGradient>
            <LinearGradient id={faceGradId} x1="20%" y1="12%" x2="80%" y2="92%">
              <Stop offset="0%" stopColor={Colors.SvgGoldSheenLight} />
              <Stop offset="52%" stopColor={Colors.AccentYellow} />
              <Stop offset="100%" stopColor={Colors.SolarGoldStroke} />
            </LinearGradient>
          </Defs>

          <Circle cx="16" cy="15.7" r="14.0" fill={`url(#${rimGradId})`} />
          <Circle
            cx="16"
            cy="15.7"
            r="10.8"
            fill={`url(#${faceGradId})`}
            stroke={Colors.Amber700}
            strokeOpacity={0.65}
            strokeWidth={0.9}
          />
          {/* Embossed crown crest + base bar */}
          <Path
            d={crownCrestPath}
            fill={Colors.Yellow100}
            opacity={0.75}
            transform="translate(-0.2, -0.45)"
          />
          <Path d={crownCrestPath} fill={Colors.Amber900} />
          <Path
            d="M10.2 20.6 H21.8"
            stroke={Colors.Amber900}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      </View>
    );
  });

export interface AnimatedRegiusCoinProps {
  size?: number;
  triggerKey?: number | string;
  decorative?: boolean;
  style?: ViewStyle;
}

/**
 * Presentation-only coin reward motion: gentle rise + one short edge-on turn,
 * settling forward in ~580ms. Respects Reduce Motion with a static coin.
 */
export const AnimatedRegiusCoin: React.FC<AnimatedRegiusCoinProps> = React.memo(
  ({ size = ResponsivePixels.size26, triggerKey = 0, decorative = true, style }) => {
    const [reduceMotion, setReduceMotion] = useState(false);
    const translateY = useRef(new Animated.Value(0)).current;
    const scaleX = useRef(new Animated.Value(1)).current;
    const scale = useRef(new Animated.Value(1)).current;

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
      return () => {
        mounted = false;
        sub?.remove?.();
      };
    }, []);

    useEffect(() => {
      if (reduceMotion) {
        translateY.setValue(0);
        scaleX.setValue(1);
        scale.setValue(1);
        return;
      }

      translateY.setValue(8);
      scaleX.setValue(1);
      scale.setValue(0.9);

      const anim = Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 560,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(scaleX, {
            toValue: 0.14,
            duration: 210,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(scaleX, {
            toValue: 1,
            duration: 350,
            easing: Easing.out(Easing.back(1.1)),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.08,
            duration: 280,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 280,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]);

      anim.start();
      return () => {
        anim.stop();
      };
    }, [triggerKey, reduceMotion, translateY, scaleX, scale]);

    return (
      <Animated.View
        style={[
          {
            transform: [{ translateY }, { scaleX }, { scale }],
          },
          style,
        ]}
      >
        <RegiusCoinIcon
          size={size}
          variant="detailed"
          decorative={decorative}
        />
      </Animated.View>
    );
  },
);
