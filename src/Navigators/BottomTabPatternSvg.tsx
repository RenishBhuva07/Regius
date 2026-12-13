import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Path,
  Circle,
  Rect,
  G,
  Defs,
  ClipPath,
  LinearGradient,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { Colors, withAlpha } from '../Assets/StyleUtilities/Colors';
import { useTheme } from '../Theme/ThemeContext';

interface BottomTabPatternSvgProps {
  width: number;
  height: number;
  cornerR?: number;
  notchW?: number;
  notchDeep?: number;
  cp?: number;
  borderW?: number;
}

export const BottomTabPatternSvg: React.FC<BottomTabPatternSvgProps> =
  React.memo(
    ({
      width: W,
      height: H,
      cornerR: R = 34,
      notchW: NOTCH_W = 40,
      notchDeep: NOTCH_DEEP = 24,
      cp: CP = 18,
      borderW: BAR_BORDER_W = 4,
    }) => {
      const { isDarkMode, activeThemeId, Colors: themeColors } = useTheme();
      const strokeColor =
        themeColors.Background ||
        (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
      const cx = W / 2;

      const getBarGradient = () => {
        if (activeThemeId === 'cyprus_sand') {
          return {
            top: Colors.CyprusTealLight,
            mid: Colors.CyprusTeal,
            bot: Colors.CyprusTealAbyss,
            aura: withAlpha(Colors.CyprusTeal, 0.4),
            leftAura: Colors.SvgCyprusTealGlow,
            haloGold: Colors.CyprusSandPaper,
            scrim: Colors.SvgSurfaceVoid,
            scrimMidOpacity: 0.16,
            scrimBotOpacity: 0.28,
          };
        }
        if (activeThemeId === 'emerald_velvet') {
          return {
            top: Colors.GreenGracious,
            mid: Colors.EmeraldDarkCanvas,
            bot: Colors.SvgNavEmeraldFade,
            aura: withAlpha(Colors.EmeraldVibrant, 0.35),
            leftAura: Colors.EmeraldVibrant,
            haloGold: Colors.EmeraldTextLight,
            scrim: Colors.SvgSurfaceVoid,
            scrimMidOpacity: 0.16,
            scrimBotOpacity: 0.28,
          };
        }
        if (activeThemeId === 'celestial_azure') {
          return {
            top: Colors.Blue600,
            mid: Colors.AzureDarkCanvas,
            bot: Colors.SvgNavAzureFade,
            aura: withAlpha(Colors.AzureSkyAccent, 0.35),
            leftAura: Colors.AzureSkyAccent,
            haloGold: Colors.AzureTextLight,
            scrim: Colors.SvgSurfaceVoid,
            scrimMidOpacity: 0.16,
            scrimBotOpacity: 0.28,
          };
        }
        if (activeThemeId === 'classic_dark' || activeThemeId === 'obsidian_gold') {
          return {
            top: Colors.DarkCheckboxUnchecked,
            mid: Colors.SvgNavMidDark,
            bot: Colors.SvgSurfaceVoid,
            aura: withAlpha(Colors.AccentYellow, 0.25),
            leftAura: Colors.SvgNavTopSlate,
            haloGold: Colors.AccentYellow,
            scrim: Colors.SvgSurfaceVoid,
            scrimMidOpacity: 0.14,
            scrimBotOpacity: 0.26,
          };
        }
        // Default: Warm Cream (classic_light)
        return {
          top: Colors.LavenderSoftHighlight,
          mid: Colors.LavenderPurple,
          bot: Colors.LavenderDeep,
          aura: Colors.LavenderPurple,
          leftAura: Colors.SvgNavLavenderAura,
          haloGold: Colors.CreamBackground,
          scrim: Colors.SvgNavLavenderScrim,
          scrimMidOpacity: 0.4,
          scrimBotOpacity: 0.64,
        };
      };

      const barGrad = getBarGradient();

      const d = [
        `M ${R} 0`,
        `L ${cx - NOTCH_W} 0`,
        // curve down into notch
        `C ${cx - NOTCH_W + CP} 0, ${
          cx - NOTCH_W * 0.55
        } ${NOTCH_DEEP}, ${cx} ${NOTCH_DEEP}`,
        // curve back up out of notch
        `C ${cx + NOTCH_W * 0.55} ${NOTCH_DEEP}, ${cx + NOTCH_W - CP} 0, ${
          cx + NOTCH_W
        } 0`,
        `L ${W - R} 0`,
        `Q ${W} 0, ${W} ${R}`,
        `L ${W} ${H - R}`,
        `Q ${W} ${H}, ${W - R} ${H}`,
        `L ${R} ${H}`,
        `Q 0 ${H}, 0 ${H - R}`,
        `L 0 ${R}`,
        `Q 0 0, ${R} 0 Z`,
      ].join(' ');

      const pad = BAR_BORDER_W;

      // Helper to generate a 4-point diamond star path
      const starPath = (x: number, y: number, s: number): string =>
        `M ${x} ${y - s} Q ${x} ${y}, ${x + s} ${y} Q ${x} ${y}, ${x} ${
          y + s
        } Q ${x} ${y}, ${x - s} ${y} Q ${x} ${y}, ${x} ${y - s} Z`;

      return (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              top: -pad,
              left: -pad,
              width: W + pad * 2,
              height: H + pad * 2,
            },
          ]}
          pointerEvents="none"
        >
          <Svg
            width={W + pad * 2}
            height={H + pad * 2}
            viewBox={`${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}`}
            fill="none"
          >
            <Defs>
              <ClipPath id="curvedBarClip">
                <Path d={d} />
              </ClipPath>
              <LinearGradient
                id="barBgGradient"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={barGrad.top} stopOpacity={1} />
                <Stop offset="35%" stopColor={barGrad.mid} stopOpacity={1} />
                <Stop offset="100%" stopColor={barGrad.bot} stopOpacity={1} />
              </LinearGradient>
              <RadialGradient
                id="barNotchHalo"
                cx="50%"
                cy="0%"
                rx="38%"
                ry="80%"
              >
                <Stop offset="0%" stopColor={barGrad.haloGold} stopOpacity={0.32} />
                <Stop offset="45%" stopColor={Colors.AccentYellow} stopOpacity={0.12} />
                <Stop offset="100%" stopColor={barGrad.mid} stopOpacity={0} />
              </RadialGradient>
              <RadialGradient
                id="barLeftAura"
                cx="18%"
                cy="50%"
                rx="35%"
                ry="70%"
              >
                <Stop offset="0%" stopColor={barGrad.leftAura} stopOpacity={0.25} />
                <Stop offset="100%" stopColor={barGrad.mid} stopOpacity={0} />
              </RadialGradient>
              <RadialGradient
                id="barRightAura"
                cx="82%"
                cy="50%"
                rx="35%"
                ry="70%"
              >
                <Stop offset="0%" stopColor={Colors.AccentYellow} stopOpacity={0.16} />
                <Stop offset="100%" stopColor={barGrad.mid} stopOpacity={0} />
              </RadialGradient>
              <LinearGradient id="barTopRim" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor={Colors.PureWhite} stopOpacity={0.06} />
                <Stop offset="50%" stopColor={Colors.PureWhite} stopOpacity={0.42} />
                <Stop offset="100%" stopColor={Colors.PureWhite} stopOpacity={0.06} />
              </LinearGradient>
              <LinearGradient
                id="barGoldStar"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={Colors.CreamBackground} stopOpacity={0.95} />
                <Stop offset="100%" stopColor={Colors.AccentYellow} stopOpacity={0.8} />
              </LinearGradient>
              {/* Soft bottom scrim deepens the label row so unselected labels hit >=4.5:1 */}
              <LinearGradient
                id="barLabelScrim"
                x1="0%"
                y1="38%"
                x2="0%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={barGrad.scrim} stopOpacity={0} />
                <Stop
                  offset="48%"
                  stopColor={barGrad.scrim}
                  stopOpacity={barGrad.scrimMidOpacity}
                />
                <Stop
                  offset="100%"
                  stopColor={barGrad.scrim}
                  stopOpacity={barGrad.scrimBotOpacity}
                />
              </LinearGradient>
            </Defs>
            <G clipPath="url(#curvedBarClip)">
              <Rect
                x={0}
                y={0}
                width={W}
                height={H}
                fill="url(#barBgGradient)"
              />
              <Rect
                x={0}
                y={0}
                width={W}
                height={H}
                fill="url(#barNotchHalo)"
              />
              <Rect x={0} y={0} width={W} height={H} fill="url(#barLeftAura)" />
              <Rect
                x={0}
                y={0}
                width={W}
                height={H}
                fill="url(#barRightAura)"
              />
              <Circle
                cx={32}
                cy={H * 0.52}
                r={16}
                stroke={withAlpha(Colors.PureWhite, 0.14)}
                strokeWidth={1}
                fill="none"
              />
              <Circle
                cx={32}
                cy={H * 0.52}
                r={28}
                stroke={withAlpha(Colors.PureWhite, 0.08)}
                strokeWidth={1}
                strokeDasharray="3 4"
                fill="none"
              />
              <Circle
                cx={32}
                cy={H * 0.52}
                r={44}
                stroke={withAlpha(Colors.PureWhite, 0.04)}
                strokeWidth={1}
                fill="none"
              />
              <Circle
                cx={W - 32}
                cy={H * 0.52}
                r={16}
                stroke={withAlpha(Colors.PureWhite, 0.14)}
                strokeWidth={1}
                fill="none"
              />
              <Circle
                cx={W - 32}
                cy={H * 0.52}
                r={28}
                stroke={withAlpha(Colors.PureWhite, 0.08)}
                strokeWidth={1}
                strokeDasharray="3 4"
                fill="none"
              />
              <Circle
                cx={W - 32}
                cy={H * 0.52}
                r={44}
                stroke={withAlpha(Colors.PureWhite, 0.04)}
                strokeWidth={1}
                fill="none"
              />
              <Path
                d={`M ${cx - 26} ${NOTCH_DEEP + 6} Q ${cx} ${
                  NOTCH_DEEP + 16
                }, ${cx + 26} ${NOTCH_DEEP + 6}`}
                stroke={withAlpha(Colors.CreamBackground, 0.22)}
                strokeWidth={1.2}
                strokeDasharray="3 3"
                fill="none"
              />
              <Path
                d={`M ${cx - 40} ${NOTCH_DEEP + 14} Q ${cx} ${
                  NOTCH_DEEP + 27
                }, ${cx + 40} ${NOTCH_DEEP + 14}`}
                stroke={withAlpha(Colors.CreamBackground, 0.12)}
                strokeWidth={1}
                fill="none"
              />
              <Path
                d={`M -15 ${H * 0.44} Q ${W * 0.22} ${H * 0.2}, ${
                  cx - NOTCH_W - 6
                } ${H * 0.5} T ${cx + NOTCH_W + 6} ${H * 0.5} Q ${W * 0.78} ${
                  H * 0.2
                }, ${W + 15} ${H * 0.44}`}
                stroke={withAlpha(Colors.PureWhite, 0.15)}
                strokeWidth={1.2}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d={`M -10 ${H * 0.64} Q ${W * 0.26} ${H * 0.8}, ${cx} ${
                  H * 0.58
                } Q ${W * 0.74} ${H * 0.8}, ${W + 10} ${H * 0.64}`}
                stroke={withAlpha(Colors.PureWhite, 0.04)}
                strokeWidth={1}
                strokeDasharray="4 5"
                fill="none"
              />
              <Path
                d={`M ${R} 2 L ${cx - NOTCH_W} 2`}
                stroke="url(#barTopRim)"
                strokeWidth={1.2}
                strokeLinecap="round"
              />
              <Path
                d={`M ${cx + NOTCH_W} 2 L ${W - R} 2`}
                stroke="url(#barTopRim)"
                strokeWidth={1.2}
                strokeLinecap="round"
              />
              <Path
                d={starPath(W * 0.16, H * 0.3, 4.2)}
                fill="url(#barGoldStar)"
              />
              <Path
                d={starPath(W * 0.35, H * 0.72, 3.2)}
                fill="url(#barGoldStar)"
                opacity={0.28}
              />
              <Path
                d={starPath(W * 0.65, H * 0.72, 3.2)}
                fill="url(#barGoldStar)"
                opacity={0.28}
              />
              <Path
                d={starPath(W * 0.84, H * 0.3, 4.2)}
                fill="url(#barGoldStar)"
              />
              <Circle
                cx={W * 0.08}
                cy={H * 0.34}
                r={1.2}
                fill={Colors.CreamBackground}
                opacity={0.65}
              />
              <Circle
                cx={W * 0.23}
                cy={H * 0.68}
                r={1.0}
                fill={Colors.CreamBackground}
                opacity={0.28}
              />
              <Circle
                cx={W * 0.41}
                cy={H * 0.24}
                r={1.1}
                fill={Colors.CreamBackground}
                opacity={0.6}
              />
              <Circle
                cx={W * 0.59}
                cy={H * 0.24}
                r={1.1}
                fill={Colors.CreamBackground}
                opacity={0.6}
              />
              <Circle
                cx={W * 0.77}
                cy={H * 0.68}
                r={1.0}
                fill={Colors.CreamBackground}
                opacity={0.28}
              />
              <Circle
                cx={W * 0.92}
                cy={H * 0.34}
                r={1.2}
                fill={Colors.CreamBackground}
                opacity={0.65}
              />
              <Rect
                x={0}
                y={0}
                width={W}
                height={H}
                fill="url(#barLabelScrim)"
              />
            </G>
            <Path
              d={d}
              fill="none"
              stroke={strokeColor}
              strokeWidth={BAR_BORDER_W}
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      );
    },
  );

export default BottomTabPatternSvg;
