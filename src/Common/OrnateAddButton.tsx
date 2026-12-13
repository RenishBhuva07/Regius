import React, { useRef, useState } from 'react';
import {
  Animated,
  Insets,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { Plus } from 'lucide-react-native';
import { Colors, withAlpha } from '../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';
import { Typography } from '../Theme/Typographys';

export interface OrnateAddButtonProps {
  shape?: 'circle' | 'pill';
  label?: string;
  icon?: React.ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
  hitSlop?: Insets;
  containerStyle?: StyleProp<ViewStyle>;
  maxFontSizeMultiplier?: number;
}

const OrnateCirclePatternSvg: React.FC = React.memo(() => (
  <View
    style={StyleSheet.absoluteFill}
    pointerEvents="none"
    accessible={false}
    accessibilityElementsHidden={true}
    importantForAccessibility="no-hide-descendants"
  >
    <Svg width="100%" height="100%" viewBox="0 0 42 42" fill="none">
      <Defs>
        <LinearGradient id="ornateCircleBg" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop
            offset="0%"
            stopColor={Colors.SvgBadgeTopSlate}
            stopOpacity={0.95}
          />
          <Stop
            offset="52%"
            stopColor={Colors.VocalPlayPillDarkBg}
            stopOpacity={0.97}
          />
          <Stop
            offset="100%"
            stopColor={Colors.SvgSurfaceVoid}
            stopOpacity={1}
          />
        </LinearGradient>
        <RadialGradient
          id="ornateCircleGlow"
          cx="50%"
          cy="90%"
          rx="65%"
          ry="60%"
        >
          <Stop
            offset="0%"
            stopColor={Colors.PeriwinkleSoft}
            stopOpacity={0.2}
          />
          <Stop
            offset="55%"
            stopColor={Colors.LavenderPurple}
            stopOpacity={0.07}
          />
          <Stop
            offset="100%"
            stopColor={Colors.SvgSurfaceVoid}
            stopOpacity={0}
          />
        </RadialGradient>
        <LinearGradient id="ornateCircleRim" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={Colors.PureWhite} stopOpacity={0.04} />
          <Stop offset="50%" stopColor={Colors.PureWhite} stopOpacity={0.34} />
          <Stop offset="100%" stopColor={Colors.PureWhite} stopOpacity={0.04} />
        </LinearGradient>
        <LinearGradient
          id="ornateCircleGlint"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <Stop
            offset="0%"
            stopColor={Colors.CreamBackground}
            stopOpacity={0.95}
          />
          <Stop
            offset="100%"
            stopColor={Colors.AccentYellow}
            stopOpacity={0.82}
          />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#ornateCircleBg)" />
      <Rect width="100%" height="100%" fill="url(#ornateCircleGlow)" />
      <Path
        d="M 10 1.2 Q 21 0.5 32 1.2"
        stroke="url(#ornateCircleRim)"
        strokeWidth={1}
        strokeLinecap="round"
      />
      <Path
        d="M -2 27 Q 18 16 44 23"
        stroke={withAlpha(Colors.PureWhite, 0.1)}
        strokeWidth={1.1}
        strokeLinecap="round"
        fill="none"
      />
      {/* Off-center champagne glint clear of the centered + icon */}
      <Path
        d="M 31.5 8 Q 31.5 11.2 34.7 11.2 Q 31.5 11.2 31.5 14.4 Q 31.5 11.2 28.3 11.2 Q 31.5 11.2 31.5 8 Z"
        fill="url(#ornateCircleGlint)"
      />
      <Circle cx={31.5} cy={11.2} r={0.55} fill={Colors.PureWhite} />
    </Svg>
  </View>
));

const OrnatePillPatternSvg: React.FC = React.memo(() => (
  <View
    style={StyleSheet.absoluteFill}
    pointerEvents="none"
    accessible={false}
    accessibilityElementsHidden={true}
    importantForAccessibility="no-hide-descendants"
  >
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 180 42"
      preserveAspectRatio="none"
      fill="none"
    >
      <Defs>
        <LinearGradient id="ornatePillBg" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop
            offset="0%"
            stopColor={Colors.SvgBadgeTopSlate}
            stopOpacity={0.95}
          />
          <Stop
            offset="52%"
            stopColor={Colors.VocalPlayPillDarkBg}
            stopOpacity={0.97}
          />
          <Stop
            offset="100%"
            stopColor={Colors.SvgSurfaceVoid}
            stopOpacity={1}
          />
        </LinearGradient>
        <RadialGradient
          id="ornatePillGlow"
          cx="50%"
          cy="92%"
          rx="60%"
          ry="65%"
        >
          <Stop
            offset="0%"
            stopColor={Colors.PeriwinkleSoft}
            stopOpacity={0.18}
          />
          <Stop
            offset="55%"
            stopColor={Colors.LavenderPurple}
            stopOpacity={0.06}
          />
          <Stop
            offset="100%"
            stopColor={Colors.SvgSurfaceVoid}
            stopOpacity={0}
          />
        </RadialGradient>
        <LinearGradient id="ornatePillRim" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={Colors.PureWhite} stopOpacity={0.04} />
          <Stop offset="50%" stopColor={Colors.PureWhite} stopOpacity={0.34} />
          <Stop offset="100%" stopColor={Colors.PureWhite} stopOpacity={0.04} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#ornatePillBg)" />
      <Rect width="100%" height="100%" fill="url(#ornatePillGlow)" />
      <Path
        d="M 18 1.2 L 162 1.2"
        stroke="url(#ornatePillRim)"
        strokeWidth={1}
        strokeLinecap="round"
      />
      <Path
        d="M -4 29 Q 68 15 184 25"
        stroke={withAlpha(Colors.PureWhite, 0.09)}
        strokeWidth={1.1}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
    {/* Unstretched champagne glint pinned to the right wing */}
    <View style={styles.pillGlintWrap} pointerEvents="none">
      <Svg width={10} height={10} viewBox="-5 -5 10 10" fill="none">
        <Defs>
          <LinearGradient
            id="ornatePillGlint"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop
              offset="0%"
              stopColor={Colors.CreamBackground}
              stopOpacity={0.95}
            />
            <Stop
              offset="100%"
              stopColor={Colors.AccentYellow}
              stopOpacity={0.82}
            />
          </LinearGradient>
        </Defs>
        <Path
          d="M 0 -3.2 Q 0 0 3.2 0 Q 0 0 0 3.2 Q 0 0 -3.2 0 Q 0 0 0 -3.2 Z"
          fill="url(#ornatePillGlint)"
        />
        <Circle cx={0} cy={0} r={0.55} fill={Colors.PureWhite} />
      </Svg>
    </View>
  </View>
));

export const OrnateAddButton: React.FC<OrnateAddButtonProps> = React.memo(
  ({
    shape = 'circle',
    label,
    icon,
    onPress,
    accessibilityLabel,
    hitSlop,
    containerStyle,
    maxFontSizeMultiplier = 1.25,
  }) => {
    const pressAnim = useRef(new Animated.Value(0)).current;
    const [isPressed, setIsPressed] = useState(false);

    const handlePressIn = () => {
      setIsPressed(true);
      Animated.timing(pressAnim, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      setIsPressed(false);
      Animated.spring(pressAnim, {
        toValue: 0,
        friction: 6,
        tension: 240,
        useNativeDriver: true,
      }).start();
    };

    const scale = pressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0.96],
    });

    const translateY = pressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1.5],
    });

    const isCircle = shape === 'circle';

    return (
      <Animated.View
        style={[
          styles.shadowWrap,
          isCircle ? styles.circleRadius : styles.pillRadius,
          isPressed && styles.shadowWrapPressed,
          { transform: [{ scale }, { translateY }] },
          containerStyle,
        ]}
      >
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          hitSlop={hitSlop}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || label || 'Add item'}
          style={[
            styles.surfaceBase,
            isCircle ? styles.circleSurface : styles.pillSurface,
            isPressed && styles.surfacePressed,
          ]}
        >
          {isCircle ? <OrnateCirclePatternSvg /> : <OrnatePillPatternSvg />}

          {isCircle ? (
            icon || (
              <Plus
                size={ResponsivePixels.size18}
                color={Colors.PureWhite}
                strokeWidth={2.6}
              />
            )
          ) : (
            <>
              {icon && <View style={styles.pillIconWrap}>{icon}</View>}
              {label !== undefined && (
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={maxFontSizeMultiplier}
                  style={styles.pillLabel}
                >
                  {label}
                </Text>
              )}
            </>
          )}
        </Pressable>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  shadowWrap: {
    ...Platform.select({
      ios: {
        shadowColor: Colors.DarkShadowAnchor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.32,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  shadowWrapPressed: {
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.14,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  circleRadius: {
    borderRadius: ResponsivePixels.size21,
  },
  pillRadius: {
    borderRadius: ResponsivePixels.size50,
  },
  surfaceBase: {
    backgroundColor: Colors.NeroBlack,
    borderWidth: 1.5,
    borderTopColor: Colors.DarkBevelTop,
    borderLeftColor: Colors.DarkBorder,
    borderRightColor: Colors.DarkBorder,
    borderBottomWidth: 3.5,
    borderBottomColor: Colors.DarkBevelAbyss,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  surfacePressed: {
    borderBottomWidth: 2,
  },
  circleSurface: {
    width: ResponsivePixels.size42,
    height: ResponsivePixels.size42,
    borderRadius: ResponsivePixels.size21,
  },
  pillSurface: {
    minHeight: ResponsivePixels.size42,
    borderRadius: ResponsivePixels.size50,
    flexDirection: 'row',
    gap: ResponsivePixels.size7,
    paddingHorizontal: ResponsivePixels.size20,
    paddingVertical: ResponsivePixels.size10,
  },
  pillIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillLabel: {
    ...Typography.bodySmallPoppinsSemiBold,
    color: Colors.PureWhite,
    fontSize: ResponsivePixels.size12_5,
    includeFontPadding: false,
    textAlign: 'center',
    flexShrink: 1,
  },
  pillGlintWrap: {
    position: 'absolute',
    top: ResponsivePixels.size7,
    right: ResponsivePixels.size11,
  },
});

export default OrnateAddButton;
