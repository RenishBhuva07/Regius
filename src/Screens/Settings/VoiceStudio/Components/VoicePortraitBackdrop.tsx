import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { VoiceVisualTheme } from '../voiceThemes';

export interface VoicePortraitBackdropProps {
  theme: VoiceVisualTheme;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  radius: number;
  quiet?: boolean;
  idPrefix?: string;
}

export const VoicePortraitBackdrop: React.FC<VoicePortraitBackdropProps> =
  React.memo(
    ({
      theme,
      width,
      height,
      centerX,
      centerY,
      radius,
      quiet = false,
      idPrefix = 'hero',
    }) => {
      if (width <= 0 || height <= 0) {
        return null;
      }

      const gradId = `voiceGlow-${idPrefix}-${theme.motif}`;
      const peakOpacity = quiet ? 0.14 : 0.28;
      const midOpacity = quiet ? 0.05 : 0.11;

      const renderHeroWatermark = () => {
        if (quiet) {
          return null;
        }

        // Offset into upper-left corner so part of the motif crops cleanly
        // and the upper-right Selected badge + centered text stay clear.
        const strokeAlpha = 0.22;
        const fillAlpha = 0.07;
        const accentAlpha = 0.3;

        switch (theme.motif) {
          case 'headphones_bella':
            // Oversized pink headphones: curved headband + two rounded earcups + cyan hinge glints
            return (
              <G transform="translate(-14, -18) rotate(-14 95 95)">
                <Path
                  d="M 32 104 C 32 42, 148 42, 148 104"
                  stroke={theme.primaryAccent}
                  strokeWidth={10}
                  strokeLinecap="round"
                  fill="none"
                  opacity={strokeAlpha}
                />
                <Rect
                  x={18}
                  y={96}
                  width={28}
                  height={48}
                  rx={14}
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Rect
                  x={134}
                  y={96}
                  width={28}
                  height={48}
                  rx={14}
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Line
                  x1={32}
                  y1={84}
                  x2={32}
                  y2={94}
                  stroke={theme.secondaryAccent}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={accentAlpha}
                />
                <Line
                  x1={148}
                  y1={84}
                  x2={148}
                  y2={94}
                  stroke={theme.secondaryAccent}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={accentAlpha}
                />
              </G>
            );

          case 'drop_earrings_nicole':
            // Pair of long glowing drop earrings + cap stitch highlights
            return (
              <G transform="translate(-6, -12) rotate(-12 85 95)">
                {/* Left drop earring */}
                <Path
                  d="M 46 42 C 46 30, 60 30, 60 42 L 60 66"
                  stroke={theme.primaryAccent}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  fill="none"
                  opacity={strokeAlpha}
                />
                <Rect
                  x={42}
                  y={66}
                  width={22}
                  height={46}
                  rx={11}
                  stroke={theme.primaryAccent}
                  strokeWidth={3.5}
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Circle
                  cx={53}
                  cy={94}
                  r={6.5}
                  fill={theme.secondaryAccent}
                  opacity={accentAlpha}
                />

                {/* Right drop earring */}
                <Path
                  d="M 102 52 C 102 40, 116 40, 116 52 L 116 76"
                  stroke={theme.primaryAccent}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  fill="none"
                  opacity={strokeAlpha}
                />
                <Rect
                  x={98}
                  y={76}
                  width={22}
                  height={46}
                  rx={11}
                  stroke={theme.primaryAccent}
                  strokeWidth={3.5}
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Circle
                  cx={109}
                  cy={104}
                  r={6.5}
                  fill={theme.secondaryAccent}
                  opacity={accentAlpha}
                />
              </G>
            );

          case 'baseball_cap_adam':
            // Oversized baseball cap profile: crown dome, panel seam, and curved brim
            return (
              <G transform="translate(-18, -14) rotate(-10 95 85)">
                <Path
                  d="M 28 106 C 28 46, 134 42, 140 100 Z"
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Path
                  d="M 84 52 C 88 70, 90 86, 88 102"
                  stroke={theme.secondaryAccent}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  fill="none"
                  opacity={accentAlpha}
                />
                <Path
                  d="M 24 106 Q 108 88, 174 114 Q 112 122, 24 106 Z"
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  strokeLinejoin="round"
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha + 0.03}
                  opacity={strokeAlpha + 0.06}
                />
                <Circle
                  cx={84}
                  cy={49}
                  r={4.5}
                  fill={theme.secondaryAccent}
                  opacity={accentAlpha}
                />
              </G>
            );

          case 'hoodie_collar_michael':
            // Enlarged angular V-neck hoodie collar outline with green edge light
            return (
              <G transform="translate(-12, 8) rotate(-8 90 95)">
                <Path
                  d="M 22 46 L 62 32 L 92 108 L 122 32 L 162 46 L 146 136 L 92 156 L 38 136 Z"
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  strokeLinejoin="round"
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Path
                  d="M 62 32 L 92 108 L 122 32"
                  stroke={theme.secondaryAccent}
                  strokeWidth={3}
                  strokeLinejoin="round"
                  fill="none"
                  opacity={accentAlpha}
                />
              </G>
            );

          case 'sunglasses_emma':
            // Oversized cat-eye sunglasses silhouette + beret pin accent
            return (
              <G transform="translate(-14, -8) rotate(-14 95 85)">
                <Path
                  d="M 20 68 C 20 56, 78 56, 78 74 C 78 98, 26 102, 20 68 Z"
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Path
                  d="M 100 74 C 100 56, 158 56, 158 68 C 152 102, 100 98, 100 74 Z"
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Path
                  d="M 78 72 Q 89 65, 100 72"
                  stroke={theme.secondaryAccent}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  fill="none"
                  opacity={accentAlpha}
                />
                <Circle
                  cx={44}
                  cy={38}
                  r={7}
                  stroke={theme.secondaryAccent}
                  strokeWidth={2.5}
                  fill={theme.secondaryAccent}
                  fillOpacity={0.14}
                  opacity={accentAlpha}
                />
              </G>
            );

          case 'swept_hair_george':
            // Swept-back layered hair crest silhouette in periwinkle & icy blue
            return (
              <G transform="translate(-16, -16) rotate(-10 90 85)">
                <Path
                  d="M 24 108 C 20 62, 66 28, 138 42 C 110 56, 94 74, 84 102"
                  stroke={theme.primaryAccent}
                  strokeWidth={5}
                  strokeLinecap="round"
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Path
                  d="M 48 118 C 52 76, 94 52, 154 66 C 128 78, 114 94, 104 116"
                  stroke={theme.secondaryAccent}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  fill="none"
                  opacity={accentAlpha}
                />
                <Path
                  d="M 72 128 C 80 96, 114 78, 158 92"
                  stroke={theme.primaryAccent}
                  strokeWidth={3}
                  strokeLinecap="round"
                  fill="none"
                  opacity={strokeAlpha}
                />
              </G>
            );

          case 'crest_helmet_heart':
            // Electric-violet domed helmet silhouette with three glowing cyan light bars
            return (
              <G transform="translate(-14, -18) rotate(-12 95 95)">
                <Path
                  d="M 28 112 C 28 42, 152 42, 152 112 Q 142 124, 126 116 L 122 92 C 114 68, 66 68, 58 92 L 54 116 Q 38 124, 28 112 Z"
                  stroke={theme.primaryAccent}
                  strokeWidth={4}
                  strokeLinejoin="round"
                  fill={theme.primaryAccent}
                  fillOpacity={fillAlpha}
                  opacity={strokeAlpha + 0.04}
                />
                <Line
                  x1={90}
                  y1={42}
                  x2={90}
                  y2={64}
                  stroke={theme.secondaryAccent}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={accentAlpha}
                />
                <Line
                  x1={52}
                  y1={64}
                  x2={64}
                  y2={74}
                  stroke={theme.secondaryAccent}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={accentAlpha}
                />
                <Line
                  x1={128}
                  y1={64}
                  x2={116}
                  y2={74}
                  stroke={theme.secondaryAccent}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={accentAlpha}
                />
              </G>
            );
        }
      };

      return (
        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={StyleSheet.absoluteFill}
        >
          <Svg width={width} height={height}>
            <Defs>
              <RadialGradient
                id={gradId}
                cx={centerX}
                cy={centerY}
                r={radius}
                gradientUnits="userSpaceOnUse"
              >
                <Stop
                  offset="0%"
                  stopColor={theme.primaryAccent}
                  stopOpacity={peakOpacity}
                />
                <Stop
                  offset="55%"
                  stopColor={theme.primaryAccent}
                  stopOpacity={midOpacity}
                />
                <Stop
                  offset="100%"
                  stopColor={theme.primaryAccent}
                  stopOpacity={0}
                />
              </RadialGradient>
            </Defs>
            <Circle
              cx={centerX}
              cy={centerY}
              r={radius}
              fill={`url(#${gradId})`}
            />
            {renderHeroWatermark()}
          </Svg>
        </View>
      );
    },
  );

export default VoicePortraitBackdrop;
