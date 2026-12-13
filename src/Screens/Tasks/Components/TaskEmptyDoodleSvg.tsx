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

export interface TaskEmptyDoodleSvgProps {
  width?: number;
  height?: number;
}

export const TaskEmptyDoodleSvg: React.FC<TaskEmptyDoodleSvgProps> = ({
  width = ResponsivePixels.size130,
  height = ResponsivePixels.size140,
}) => {
  return (
    <View style={[styles.container, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height} viewBox="0 0 130 140" fill="none">
        <Defs>
          <LinearGradient
            id="taskDoodleGold"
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
            id="taskDoodlePurple"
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

        {/* Checklist card */}
        <G transform="translate(40, 40)">
          <Rect
            x={2}
            y={8}
            width={46}
            height={52}
            rx={11}
            fill={Colors.PureWhite}
            stroke={IllustrationColors.SketchFrameBeige}
            strokeWidth={1.6}
          />
          {/* Clipboard top clasp */}
          <Rect
            x={15}
            y={3}
            width={20}
            height={8}
            rx={4}
            fill="url(#taskDoodleGold)"
          />
          {/* Row 1: checked gold box + line */}
          <Rect
            x={9}
            y={19}
            width={9}
            height={9}
            rx={3}
            fill="url(#taskDoodleGold)"
          />
          <Path
            d="M 11.4 23.6 L 13 25.2 L 16 21.8"
            stroke={Colors.PureWhite}
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect
            x={22}
            y={21.7}
            width={19}
            height={3.6}
            rx={1.8}
            fill={IllustrationColors.SketchDividerCream}
          />

          {/* Row 2: checked purple box + line */}
          <Rect
            x={9}
            y={32}
            width={9}
            height={9}
            rx={3}
            fill="url(#taskDoodlePurple)"
          />
          <Path
            d="M 11.4 36.6 L 13 38.2 L 16 34.8"
            stroke={Colors.PureWhite}
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect
            x={22}
            y={34.7}
            width={16}
            height={3.6}
            rx={1.8}
            fill={IllustrationColors.SketchDividerCream}
          />

          {/* Row 3: open box + line */}
          <Rect
            x={9.5}
            y={45.5}
            width={8}
            height={8}
            rx={2.5}
            stroke={IllustrationColors.TaskRuleBeige}
            strokeWidth={1.5}
            fill="none"
          />
          <Rect
            x={22}
            y={47.7}
            width={13}
            height={3.6}
            rx={1.8}
            fill={IllustrationColors.ReminderDoodleLinen}
          />
        </G>

        {/* Orbital accent marks */}
        <Path
          d="M 22 60 C 18 66, 18 76, 22 82"
          stroke="url(#taskDoodleGold)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M 108 60 C 112 66, 112 76, 108 82"
          stroke="url(#taskDoodlePurple)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />

        {/* Restrained sparkles */}
        <Path
          d="M 93 24 L 95 30 L 101 32 L 95 34 L 93 40 L 91 34 L 85 32 L 91 30 Z"
          fill={Colors.AccentYellow}
        />
        <Path
          d="M 33 21 L 34 25 L 38 26 L 34 27 L 33 31 L 32 27 L 28 26 L 32 25 Z"
          fill={Colors.LavenderPurple}
        />
        <Circle cx={96} cy={96} r={3} fill={Colors.AccentGreen} opacity={0.7} />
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

export default TaskEmptyDoodleSvg;
