import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Circle,
  Rect,
  G,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import { Colors, IllustrationColors } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';

export interface DashboardEmptyDoodleSvgProps {
  width?: number;
  height?: number;
}

export const DashboardEmptyDoodleSvg: React.FC<DashboardEmptyDoodleSvgProps> = ({
  width = ResponsivePixels.size130,
  height = ResponsivePixels.size140,
}) => {
  return (
    <View style={[styles.container, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height} viewBox="0 0 130 140" fill="none">
        <Defs>
          <LinearGradient
            id="dashDoodleGold"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={Colors.WorkLightBorder} />
            <Stop offset="50%" stopColor={Colors.AccentYellow} />
            <Stop offset="100%" stopColor={Colors.SvgDoodleGoldShadow} />
          </LinearGradient>
          <LinearGradient
            id="dashDoodlePurple"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={Colors.MindfulLightBorder} />
            <Stop offset="50%" stopColor={Colors.LavenderPurple} />
            <Stop offset="100%" stopColor={Colors.BentoVioletStopDeep} />
          </LinearGradient>
        </Defs>

        {/* Orbital dashed ring */}
        <Circle
          cx={65}
          cy={70}
          r={52}
          stroke={IllustrationColors.ReminderDoodleLinen}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />

        {/* Subtle orbital arc accents */}
        <Path
          d="M 21 58 C 17 66, 17 76, 21 84"
          stroke="url(#dashDoodlePurple)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M 109 58 C 113 66, 113 76, 109 84"
          stroke="url(#dashDoodleGold)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />

        {/* Central Planner Card */}
        <G transform="translate(38, 41)">
          {/* Planner page body */}
          <Rect
            x={2}
            y={8}
            width={50}
            height={50}
            rx={11}
            fill={Colors.PureWhite}
            stroke={IllustrationColors.SketchFrameBeige}
            strokeWidth={1.6}
          />
          {/* Top planner header band */}
          <Path
            d="M 2 19 C 2 12.9, 6.9 8, 13 8 L 41 8 C 47.1 8, 52 12.9, 52 19 L 52 22 L 2 22 Z"
            fill="url(#dashDoodleGold)"
          />
          {/* Binding rings */}
          <Rect
            x={14}
            y={3}
            width={4.5}
            height={10}
            rx={2.25}
            fill={Colors.SvgDoodleGoldShadow}
          />
          <Rect
            x={35.5}
            y={3}
            width={4.5}
            height={10}
            rx={2.25}
            fill={Colors.SvgDoodleGoldShadow}
          />
          {/* Time dots & schedule lines */}
          <Circle cx={13} cy={31} r={3} fill="url(#dashDoodlePurple)" />
          <Rect
            x={20}
            y={29.2}
            width={22}
            height={3.6}
            rx={1.8}
            fill={IllustrationColors.SketchDividerCream}
          />
          <Circle cx={13} cy={41} r={3} fill={Colors.AccentGreen} opacity={0.85} />
          <Rect
            x={20}
            y={39.2}
            width={17}
            height={3.6}
            rx={1.8}
            fill={IllustrationColors.SketchDividerCream}
          />
          <Circle cx={13} cy={50} r={2.5} fill={Colors.AccentYellow} />
          <Rect
            x={20}
            y={48.4}
            width={13}
            height={3.2}
            rx={1.6}
            fill={IllustrationColors.ReminderDoodleLinen}
          />
        </G>

        {/* Restrained sparkles */}
        <Path
          d="M 94 25 L 96 31 L 102 33 L 96 35 L 94 41 L 92 35 L 86 33 L 92 31 Z"
          fill={Colors.AccentYellow}
        />
        <Path
          d="M 32 22 L 33 26 L 37 27 L 33 28 L 32 32 L 31 28 L 27 27 L 31 26 Z"
          fill={Colors.LavenderPurple}
        />
        <Circle cx={97} cy={97} r={3} fill={Colors.AccentGreen} opacity={0.7} />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default DashboardEmptyDoodleSvg;
