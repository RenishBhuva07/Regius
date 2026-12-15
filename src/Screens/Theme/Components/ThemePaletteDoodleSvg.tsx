import React from 'react';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Path,
  Circle,
  Rect,
  G,
  Line,
} from 'react-native-svg';
import {
  ThemePresetId,
  getThemeFourSwatches,
  isLightColor,
  useAppTheme,
} from '../../../Theme';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';

export interface ThemePaletteDoodleSvgProps {
  browsedThemeId: ThemePresetId;
}

const DAB_POSITIONS = [
  { cx: 13, cy: 22.5 }, // Canvas
  { cx: 21.5, cy: 16.5 }, // Surface
  { cx: 31, cy: 16.5 }, // Accent
  { cx: 39, cy: 22.5 }, // Foreground
] as const;

// Smooth kidney-shaped palette positioned slightly left, with an even-odd thumb hole cutout
const KIDNEY_WITH_THUMB_HOLE_PATH =
  'M 4.5 29 ' +
  'C 3.8 16, 15.5 9, 27.5 9 ' +
  'C 39.5 9, 48 16, 47.2 27 ' +
  'C 46.4 35, 38 36.5, 32 35 ' +
  'C 26 33.5, 24.5 37.5, 23.5 42.5 ' +
  'C 21.8 48.5, 14 50, 9 46 ' +
  'C 4.5 42.5, 4.5 35.5, 4.5 29 Z ' +
  'M 13.8 36.2 ' +
  'A 3.6 3.6 0 1 0 13.8 43.4 ' +
  'A 3.6 3.6 0 1 0 13.8 36.2 Z';

export const ThemePaletteDoodleSvg: React.FC<ThemePaletteDoodleSvgProps> =
  React.memo(({ browsedThemeId }) => {
    const { isDarkMode } = useAppTheme();
    const size = ResponsivePixels.size72;
    const swatches = getThemeFourSwatches(browsedThemeId);
    const accentHex = swatches[2].hex;

    const getContrastEdge = (hex: string) =>
      isLightColor(hex)
        ? withAlpha(Colors.PureBlack, isDarkMode ? 0.36 : 0.24)
        : withAlpha(Colors.PureWhite, isDarkMode ? 0.36 : 0.26);

    const paletteOutline = isDarkMode
      ? withAlpha(Colors.PureWhite, 0.22)
      : withAlpha(Colors.PureBlack, 0.18);

    const contactShadowColor = withAlpha(
      Colors.PureBlack,
      isDarkMode ? 0.36 : 0.16,
    );

    return (
      <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
        <Defs>
          <LinearGradient
            id="paletteIvoryWoodGrad"
            x1="5"
            y1="9"
            x2="45"
            y2="49"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#FBF6EA" />
            <Stop offset="0.6" stopColor="#F1E8D6" />
            <Stop offset="1" stopColor="#E1D4BC" />
          </LinearGradient>

          <LinearGradient
            id="brushWoodGrad"
            x1="-3.2"
            y1="-22"
            x2="3.2"
            y2="5"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#C89668" />
            <Stop offset="0.55" stopColor="#B48153" />
            <Stop offset="1" stopColor="#94643B" />
          </LinearGradient>

          <LinearGradient
            id="brassFerruleGrad"
            x1="-3.5"
            y1="5"
            x2="3.5"
            y2="11"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#E2C783" />
            <Stop offset="0.55" stopColor="#C4A45B" />
            <Stop offset="1" stopColor="#967A3C" />
          </LinearGradient>
        </Defs>

        {/* 1. Curved Paint Stroke Below Palette (Theme Accent) */}
        <Path
          d="M 18 59.5 C 27 63.5, 40 62.5, 50.5 55.2 C 52.2 54, 53.6 55.8, 51.8 57.8 C 43.2 65.5, 28.5 66.5, 17 61.8 C 15.4 61.1, 16.4 58.8, 18 59.5 Z"
          fill={accentHex}
          stroke={getContrastEdge(accentHex)}
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        <Path
          d="M 19.8 60.4 C 28.5 63.4, 39.5 62.6, 48.6 56.8"
          stroke={withAlpha(Colors.PureWhite, 0.32)}
          strokeWidth="0.7"
          strokeLinecap="round"
          fill="none"
        />

        {/* 2. Soft Contact Shadow Under Palette */}
        <G transform="translate(1.2, 1.6)">
          <Path
            d={KIDNEY_WITH_THUMB_HOLE_PATH}
            fill={contactShadowColor}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        </G>

        {/* 3. Painter's Palette (Left-Aligned, Ivory / Light-Wood Finish) */}
        <Path
          d={KIDNEY_WITH_THUMB_HOLE_PATH}
          fill="url(#paletteIvoryWoodGrad)"
          fillRule="evenodd"
          clipRule="evenodd"
          stroke={paletteOutline}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Top-left bevel highlight */}
        <Path
          d="M 6.8 26.5 C 6.8 16.2, 16.2 10.8, 27.5 10.8 C 35 10.8, 41 13.4, 44 18"
          stroke={withAlpha(Colors.PureWhite, 0.72)}
          strokeWidth="0.9"
          strokeLinecap="round"
          fill="none"
        />

        {/* Four Opaque Paint Dabs: Canvas, Surface, Accent, Foreground */}
        {swatches.map((swatch, index) => {
          const pos = DAB_POSITIONS[index];
          return (
            <Circle
              key={`${swatch.label}-${index}`}
              cx={pos.cx}
              cy={pos.cy}
              r="3.3"
              fill={swatch.hex}
              stroke={getContrastEdge(swatch.hex)}
              strokeWidth="0.9"
            />
          );
        })}

        {/* 4. Flat Paintbrush Along Right Side (Tip Pointing Down Toward Stroke) */}
        <G transform="translate(56, 31) rotate(16)">
          {/* Subtle drop shadow behind brush */}
          <Path
            d="M -1.5 -21.5 L 2 -21.5 L 3.8 6 L -2.8 6 Z"
            fill={withAlpha(Colors.PureBlack, isDarkMode ? 0.3 : 0.1)}
            transform="translate(1.2, 1.2)"
          />

          {/* Warm wooden handle */}
          <Path
            d="M -1.8 -22 C -1.8 -23.5, 1.8 -23.5, 1.8 -22 L 3.2 5 L -3.2 5 Z"
            fill="url(#brushWoodGrad)"
            stroke={withAlpha(Colors.PureBlack, 0.2)}
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <Line
            x1="-0.9"
            y1="-20.5"
            x2="-1.8"
            y2="4"
            stroke={withAlpha(Colors.PureWhite, 0.35)}
            strokeWidth="0.7"
            strokeLinecap="round"
          />

          {/* Short brass ferrule */}
          <Rect
            x="-3.6"
            y="5"
            width="7.2"
            height="6"
            rx="0.9"
            fill="url(#brassFerruleGrad)"
            stroke={withAlpha(Colors.PureBlack, 0.24)}
            strokeWidth="0.7"
          />
          <Line
            x1="-3.1"
            y1="7.8"
            x2="3.1"
            y2="7.8"
            stroke={withAlpha(Colors.PureBlack, 0.22)}
            strokeWidth="0.6"
          />

          {/* Broad flat bristles */}
          <Path
            d="M -3.8 11 L 3.8 11 L 4.7 20.5 L -4.7 20.5 Z"
            fill="#EAE0CE"
            stroke={withAlpha(Colors.PureBlack, 0.2)}
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <Line
            x1="-1.5"
            y1="11.5"
            x2="-1.8"
            y2="16.2"
            stroke={withAlpha(Colors.PureBlack, 0.14)}
            strokeWidth="0.6"
          />
          <Line
            x1="1.5"
            y1="11.5"
            x2="1.8"
            y2="16.2"
            stroke={withAlpha(Colors.PureBlack, 0.14)}
            strokeWidth="0.6"
          />

          {/* Broad bristle tip dipped in previewed theme Accent */}
          <Path
            d="M -4.3 16.5 L 4.3 16.5 L 4.8 21.2 C 4.8 21.8, -4.8 21.8, -4.8 21.2 Z"
            fill={accentHex}
            stroke={getContrastEdge(accentHex)}
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
        </G>
      </Svg>
    );
  });

export default ThemePaletteDoodleSvg;
