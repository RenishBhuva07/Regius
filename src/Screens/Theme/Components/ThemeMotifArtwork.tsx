import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Circle, Rect, Line, Ellipse } from 'react-native-svg';
import { ThemePresetId } from '../../../Theme/ThemeContext';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';

interface ThemeMotifArtworkProps {
  themeId: ThemePresetId;
  accentColor: string;
  canvasColor: string;
}

export const ThemeMotifArtwork: React.FC<ThemeMotifArtworkProps> = React.memo(
  ({ themeId, accentColor, canvasColor }) => {
    const renderMotif = () => {
      switch (themeId) {
        case 'classic_light':
          return (
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 220"
              preserveAspectRatio="xMidYMid slice"
            >
              <Path
                d="M 210 -10 Q 285 60 370 40"
                stroke={withAlpha(accentColor, 0.28)}
                strokeWidth="1.4"
                fill="none"
              />
              <Path
                d="M 245 -15 Q 305 42 375 24"
                stroke={withAlpha(accentColor, 0.16)}
                strokeWidth="1"
                fill="none"
              />
              <Circle
                cx="326"
                cy="32"
                r="44"
                fill={withAlpha(Colors.CreamSurfaceAlt, 0.75)}
              />
            </Svg>
          );

        case 'classic_dark':
          return (
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 220"
              preserveAspectRatio="xMidYMid slice"
            >
              <Rect
                x="220"
                y="-20"
                width="160"
                height="160"
                rx="28"
                fill={withAlpha(Colors.DarkCardBackground, 0.65)}
              />
              <Line
                x1="18"
                y1="2"
                x2="342"
                y2="2"
                stroke={withAlpha(accentColor, 0.65)}
                strokeWidth="1.5"
              />
              <Path
                d="M 270 0 L 360 0 L 360 90"
                stroke={withAlpha(accentColor, 0.35)}
                strokeWidth="1.2"
                fill="none"
              />
            </Svg>
          );

        case 'cyprus_sand':
          return (
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 220"
              preserveAspectRatio="xMidYMid slice"
            >
              <Path
                d="M 215 220 L 215 110 A 56 56 0 0 1 327 110 L 327 220"
                stroke={withAlpha(Colors.CyprusSandPaper, 0.22)}
                strokeWidth="1.5"
                fill={withAlpha(Colors.CyprusTealLight, 0.14)}
              />
              <Path
                d="M 250 220 L 250 130 A 38 38 0 0 1 326 130 L 326 220"
                stroke={withAlpha(Colors.CyprusSandPaper, 0.14)}
                strokeWidth="1"
                fill="none"
              />
              <Path
                d="M -10 175 Q 70 135 145 180"
                stroke={withAlpha(Colors.CyprusSandPaper, 0.12)}
                strokeWidth="1.2"
                fill="none"
              />
            </Svg>
          );

        case 'emerald_velvet':
          return (
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 220"
              preserveAspectRatio="xMidYMid slice"
            >
              <Circle
                cx="320"
                cy="24"
                r="82"
                fill={withAlpha(Colors.EmeraldDarkCard, 0.85)}
              />
              <Circle
                cx="320"
                cy="24"
                r="52"
                stroke={withAlpha(accentColor, 0.26)}
                strokeWidth="1.2"
                fill="none"
              />
              <Line
                x1="28"
                y1="2"
                x2="180"
                y2="2"
                stroke={withAlpha(accentColor, 0.45)}
                strokeWidth="1.4"
              />
            </Svg>
          );

        case 'celestial_azure':
          return (
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 220"
              preserveAspectRatio="xMidYMid slice"
            >
              <Ellipse
                cx="295"
                cy="58"
                rx="92"
                ry="46"
                transform="rotate(-18 295 58)"
                stroke={withAlpha(accentColor, 0.28)}
                strokeWidth="1.2"
                fill="none"
              />
              <Circle
                cx="295"
                cy="58"
                r="26"
                stroke={withAlpha(accentColor, 0.18)}
                strokeWidth="1"
                fill={withAlpha(canvasColor, 0.3)}
              />
              <Circle
                cx="222"
                cy="42"
                r="2.5"
                fill={withAlpha(accentColor, 0.65)}
              />
            </Svg>
          );

        case 'obsidian_gold':
          return (
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 220"
              preserveAspectRatio="xMidYMid slice"
            >
              <Rect
                x="10"
                y="10"
                width="340"
                height="200"
                rx="16"
                stroke={withAlpha(accentColor, 0.26)}
                strokeWidth="1"
                fill="none"
              />
              <Path
                d="M 306 28 L 312 18 L 318 24 L 324 16 L 330 24 L 336 18 L 342 28 Z"
                stroke={withAlpha(accentColor, 0.48)}
                strokeWidth="1.2"
                fill={withAlpha(accentColor, 0.1)}
              />
            </Svg>
          );

        default:
          return null;
      }
    };

    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {renderMotif()}
      </View>
    );
  },
);

export default ThemeMotifArtwork;
