import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';
import {
  Colors as StaticColors,
  compositeColorOver,
  withAlpha,
} from '../Assets/StyleUtilities/Colors';
import { Fonts } from '../Theme/fonts';
import { useAppTheme } from '../Theme/useAppTheme';

export type RecessedSurface = 'sheet' | 'canvas';

export interface RecessedTextSegment {
  text: string;
  style?: StyleProp<TextStyle>;
}

export interface RecessedTextProps {
  children?: string;
  segments?: RecessedTextSegment[];
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  surface?: RecessedSurface;
  mainColor?: string;
  highlightColor?: string;
  shadeColor?: string;
  offset?: number;
  accessibilityLabel?: string;
  testID?: string;
}

// Renders letterpress/debossed text with opaque main fill and 1px bevel edges
// so behind-layers never bleed through and VoiceOver/TalkBack reads it once.
export const RecessedText: React.FC<RecessedTextProps> = React.memo(
  ({
    children,
    segments,
    style,
    containerStyle,
    surface = 'sheet',
    mainColor,
    highlightColor,
    shadeColor,
    offset = 1,
    accessibilityLabel,
    testID,
  }) => {
    const {
      isDarkMode,
      activeThemeId,
      bgMain,
      surfaceAlt,
      sheetWatermarkText,
      canvasWatermarkText,
    } = useAppTheme();

    const isLightSurface =
      !isDarkMode || (surface === 'sheet' && activeThemeId === 'cyprus_sand');

    const surfaceHex = useMemo(() => {
      if (surface === 'canvas') {
        return bgMain;
      }
      if (activeThemeId === 'cyprus_sand') {
        return StaticColors.CyprusSandPaper;
      }
      return isDarkMode ? surfaceAlt : StaticColors.CreamSurfaceAlt;
    }, [surface, bgMain, activeThemeId, isDarkMode, surfaceAlt]);

    const resolvedMainColor = useMemo(() => {
      const base =
        mainColor ??
        (surface === 'canvas' ? canvasWatermarkText : sheetWatermarkText);
      return compositeColorOver(base, surfaceHex);
    }, [
      mainColor,
      surface,
      canvasWatermarkText,
      sheetWatermarkText,
      surfaceHex,
    ]);

    const resolvedHighlightColor = useMemo(
      () =>
        highlightColor ??
        (isLightSurface
          ? withAlpha(StaticColors.PureWhite, 0.88)
          : withAlpha(StaticColors.PureWhite, 0.13)),
      [highlightColor, isLightSurface],
    );

    const resolvedShadeColor = useMemo(
      () =>
        shadeColor ??
        (isLightSurface
          ? withAlpha(StaticColors.PureBlack, 0.15)
          : withAlpha(StaticColors.PureBlack, 0.72)),
      [shadeColor, isLightSurface],
    );

    const renderContent = (layerType: 'main' | 'shade' | 'highlight') => {
      if (!segments || segments.length === 0) {
        return children;
      }

      const layerColor =
        layerType === 'shade'
          ? resolvedShadeColor
          : layerType === 'highlight'
            ? resolvedHighlightColor
            : resolvedMainColor;

      return segments.map((segment, index) => {
        const flat = StyleSheet.flatten(segment.style) || {};
        if (layerType === 'main') {
          const segColor = flat.color
            ? compositeColorOver(String(flat.color), surfaceHex)
            : resolvedMainColor;
          return (
            <Text key={index} style={[flat, { color: segColor }]}>
              {segment.text}
            </Text>
          );
        }

        const { color: _ignoredColor, ...geometryStyle } = flat;
        return (
          <Text key={index} style={[geometryStyle, { color: layerColor }]}>
            {segment.text}
          </Text>
        );
      });
    };

    const computedA11yLabel = useMemo(() => {
      if (accessibilityLabel) {
        return accessibilityLabel;
      }
      if (segments && segments.length > 0) {
        return segments.map(s => s.text).join('');
      }
      return children;
    }, [accessibilityLabel, segments, children]);

    return (
      <View style={[styles.container, containerStyle]}>
        {/* Top-left inset shadow edge */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                { translateX: -offset * 0.5 },
                { translateY: -offset },
              ],
            },
          ]}
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden={true}
          importantForAccessibility="no-hide-descendants"
        >
          <Text
            style={[styles.baseText, style, { color: resolvedShadeColor }]}
            accessible={false}
            allowFontScaling={true}
          >
            {renderContent('shade')}
          </Text>
        </View>

        {/* Bottom-right soft highlight bevel */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                { translateX: offset * 0.5 },
                { translateY: offset },
              ],
            },
          ]}
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden={true}
          importantForAccessibility="no-hide-descendants"
        >
          <Text
            style={[styles.baseText, style, { color: resolvedHighlightColor }]}
            accessible={false}
            allowFontScaling={true}
          >
            {renderContent('highlight')}
          </Text>
        </View>

        {/* Primary readable layer */}
        <Text
          style={[styles.baseText, style, { color: resolvedMainColor }]}
          accessible={true}
          accessibilityLabel={computedA11yLabel}
          allowFontScaling={true}
          testID={testID}
        >
          {renderContent('main')}
        </Text>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  baseText: {
    fontFamily: Fonts.ranade.bold,
  },
});

export default RecessedText;
