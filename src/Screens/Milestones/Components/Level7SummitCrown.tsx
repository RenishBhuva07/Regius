import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  G,
} from 'react-native-svg';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';

export type Level7CrownVisualState = 'locked' | 'next_goal' | 'unlocked';

interface Level7SummitCrownProps {
  state: Level7CrownVisualState;
  isDarkMode: boolean;
  children: React.ReactNode;
}

export const CROWN_WIDTH = ResponsivePixels.scale(132);
export const CROWN_HEIGHT = ResponsivePixels.scale(118);
// Center of the embedded 58px round badge inside the 132x118 crown artwork
export const CROWN_BADGE_CENTER_Y = ResponsivePixels.scale(56);

export const Level7SummitCrown: React.FC<Level7SummitCrownProps> = ({
  state,
  isDarkMode,
  children,
}) => {
  const isUnlocked = state === 'unlocked';
  const isNextGoal = state === 'next_goal';

  const bodyTopStop = isUnlocked
    ? Colors.SvgGoldSheenLight
    : isNextGoal
    ? Colors.AccentYellow
    : Colors.SovereignCrestGold;
  const bodyMidStop = isUnlocked
    ? Colors.ObsidianGoldAntique
    : isNextGoal
    ? Colors.SovereignCrestGold
    : Colors.SovereignWarmGold;
  const bodyBottomStop = isUnlocked
    ? Colors.HabitBurnishedAmber
    : isNextGoal
    ? Colors.Amber700
    : Colors.Amber900;

  const wingShade = isUnlocked
    ? Colors.SolarGoldStroke
    : isNextGoal
    ? Colors.SovereignWarmGold
    : Colors.Amber800;

  const rimStroke = isUnlocked
    ? Colors.GoldSparkleTint
    : isNextGoal
    ? Colors.SvgGoldSheenLight
    : withAlpha(Colors.SovereignCrestGold, 0.7);

  const bandTopStop = isUnlocked
    ? Colors.Amber700
    : isNextGoal
    ? Colors.Amber800
    : Colors.Amber900;
  const bandBottomStop = isUnlocked
    ? Colors.Amber900
    : isDarkMode
    ? Colors.RoadDiscLockedZigzagDarkBevel
    : Colors.WarmHeaderBottomBevel;

  const haloOpacity = isUnlocked ? 0.34 : isNextGoal ? 0.22 : 0.1;
  const haloColor = isUnlocked
    ? Colors.ObsidianGold
    : isNextGoal
    ? Colors.AccentYellow
    : Colors.SovereignCrestGold;

  return (
    <View style={styles.wrapper}>
      {/* Decorative crown vector layers excluded from touch & accessibility */}
      <Svg
        width={CROWN_WIDTH}
        height={CROWN_HEIGHT}
        viewBox="0 0 132 118"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Defs>
          <RadialGradient id="summitHalo" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={haloColor} stopOpacity={haloOpacity} />
            <Stop offset="70%" stopColor={haloColor} stopOpacity={haloOpacity * 0.4} />
            <Stop offset="100%" stopColor={haloColor} stopOpacity={0} />
          </RadialGradient>

          <LinearGradient id="crownBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={bodyTopStop} />
            <Stop offset="55%" stopColor={bodyMidStop} />
            <Stop offset="100%" stopColor={bodyBottomStop} />
          </LinearGradient>

          <LinearGradient id="crownBandGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={bandTopStop} />
            <Stop offset="100%" stopColor={bandBottomStop} />
          </LinearGradient>
        </Defs>

        {/* Single soft halo behind the crown */}
        <Circle cx="66" cy="58" r="57" fill="url(#summitHalo)" />

        {/* Broad symmetrical 3-peak crown body */}
        <Path
          d="M 14 20 L 36 38 L 66 7 L 96 38 L 118 20 L 120 91 Q 66 87 12 91 Z"
          fill="url(#crownBodyGrad)"
          stroke={rimStroke}
          strokeWidth={isNextGoal ? 2.4 : 2}
          strokeLinejoin="round"
        />

        {/* Subtle side wing facets for sculptural depth */}
        <G opacity={isUnlocked ? 0.42 : 0.3}>
          <Path d="M 15 22 L 36 39 L 34 89 L 13 90 Z" fill={wingShade} />
          <Path d="M 117 22 L 96 39 L 98 89 L 119 90 Z" fill={wingShade} />
        </G>

        {/* Champagne upper-edge highlight along peaks */}
        <Path
          d="M 16 21 L 36 38 L 66 8.5 L 96 38 L 116 21"
          fill="none"
          stroke={Colors.GoldSparkleTint}
          strokeWidth={isUnlocked ? 2 : isNextGoal ? 1.8 : 1}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={isUnlocked ? 0.9 : isNextGoal ? 0.8 : 0.45}
        />

        {/* Peak finials */}
        <Circle
          cx="14"
          cy="19"
          r="4.2"
          fill={bodyTopStop}
          stroke={rimStroke}
          strokeWidth="1.2"
        />
        <Circle
          cx="66"
          cy="6.5"
          r="5"
          fill={isUnlocked ? Colors.GoldSparkleTint : bodyTopStop}
          stroke={rimStroke}
          strokeWidth="1.4"
        />
        <Circle
          cx="118"
          cy="19"
          r="4.2"
          fill={bodyTopStop}
          stroke={rimStroke}
          strokeWidth="1.2"
        />

        {/* Thick curved bronze base band */}
        <Path
          d="M 11 90 Q 66 85.5 121 90 L 119 103 Q 66 109.5 13 103 Z"
          fill="url(#crownBandGrad)"
          stroke={rimStroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <Path
          d="M 13 91 Q 66 87 119 91"
          fill="none"
          stroke={isUnlocked ? Colors.SvgGoldSheenLight : rimStroke}
          strokeWidth="1.4"
          opacity={isUnlocked ? 0.85 : 0.6}
        />

        {/* Thin inset seat mounting the round badge inside the crown */}
        <Circle
          cx="66"
          cy="56"
          r="31.5"
          fill={
            isDarkMode
              ? withAlpha(Colors.PureBlack, 0.45)
              : withAlpha(Colors.Amber900, 0.35)
          }
          stroke={isUnlocked ? Colors.GoldSparkleTint : rimStroke}
          strokeWidth="1.5"
        />

        {/* Small static glint on upper-right peak when unlocked */}
        {isUnlocked && (
          <Path
            d="M 103 10 L 104.5 14.5 L 109 16 L 104.5 17.5 L 103 22 L 101.5 17.5 L 97 16 L 101.5 14.5 Z"
            fill={Colors.GoldSparkleTint}
          />
        )}
      </Svg>

      {/* Embedded round Level 7 badge centered horizontally & in crown body */}
      <View style={styles.badgeMount}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: CROWN_WIDTH,
    height: CROWN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeMount: {
    position: 'absolute',
    top: CROWN_BADGE_CENTER_Y - ResponsivePixels.size29,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
