import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Circle,
  G,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import { Colors, IllustrationColors } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';

export interface HabitEmptyDoodleSvgProps {
  width?: number;
  height?: number;
}

export const HabitEmptyDoodleSvg: React.FC<HabitEmptyDoodleSvgProps> = ({
  width = ResponsivePixels.size130,
  height = ResponsivePixels.size140,
}) => {
  return (
    <View style={[styles.container, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height} viewBox="0 0 130 140" fill="none">
        <Defs>
          <LinearGradient
            id="habitDoodlePurple"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={Colors.MindfulLightBorder} />
            <Stop offset="50%" stopColor={Colors.LavenderPurple} />
            <Stop offset="100%" stopColor={Colors.BentoVioletStopDeep} />
          </LinearGradient>
          <LinearGradient
            id="habitDoodleGold"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={Colors.WorkLightBorder} />
            <Stop offset="50%" stopColor={Colors.AccentYellow} />
            <Stop offset="100%" stopColor={Colors.SvgDoodleGoldShadow} />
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

        {/* Orbital breath arcs */}
        <Path
          d="M 22 57 C 18 64, 18 76, 22 83"
          stroke="url(#habitDoodlePurple)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M 108 57 C 112 64, 112 76, 108 83"
          stroke="url(#habitDoodlePurple)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />

        {/* Central layered Flame motif */}
        <G transform="translate(40, 39)">
          {/* Outer flame */}
          <Path
            d="M 26 4 C 26 4, 42 18, 42 35 C 42 46.5, 34.4 55, 25 55 C 15.6 55, 8 46.5, 8 35 C 8 27, 12 20.5, 15.5 16.5 C 15.5 22, 18.5 24, 18.5 24 C 18.5 16, 22 9.5, 26 4 Z"
            fill="url(#habitDoodlePurple)"
            opacity={0.92}
          />
          {/* Inner warm flame core */}
          <Path
            d="M 25.5 23 C 25.5 23, 33 30.5, 33 39 C 33 44.8, 29.4 49, 25 49 C 20.6 49, 17 44.8, 17 39 C 17 33.5, 21.5 27.5, 25.5 23 Z"
            fill="url(#habitDoodleGold)"
          />
          {/* Base ember dot */}
          <Circle cx={25} cy={41.5} r={3} fill={Colors.PureWhite} opacity={0.85} />
        </G>

        {/* Restrained sparkles */}
        <Path
          d="M 93 24 L 95 30 L 101 32 L 95 34 L 93 40 L 91 34 L 85 32 L 91 30 Z"
          fill={Colors.AccentYellow}
        />
        <Path
          d="M 33 21 L 34 25 L 38 26 L 34 27 L 33 31 L 32 27 L 28 26 L 32 25 Z"
          fill={Colors.LavenderPurple}
        />
        <Circle cx={96} cy={95} r={3} fill={Colors.AccentGreen} opacity={0.7} />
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

export default HabitEmptyDoodleSvg;
