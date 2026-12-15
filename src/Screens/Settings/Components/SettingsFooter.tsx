import React, { useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { Fonts } from '../../../Theme/fonts';
import Colors, { withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { useAppTheme } from '../../../Theme/useAppTheme';
import { RecessedText, RecessedTextSegment } from '../../../Common/RecessedText';
import { useSettingsTheme } from './types';
import SettingsWatermarkDoodleSvg from './SettingsWatermarkDoodleSvg';
import { APP_METADATA } from '../../../Utils/appMetadata';

export const SettingsFooter: React.FC = () => {
  const { isDarkMode } = useSettingsTheme();
  const { canvasWatermarkSubtext } = useAppTheme();
  const { width, fontScale } = useWindowDimensions();

  const isCompactLayout = width < 360 || fontScale >= 1.25;
  const isVeryNarrow = width < 320;

  const subtextColor = canvasWatermarkSubtext;
  const regiusHighlightColor = isDarkMode
    ? withAlpha(Colors.PeriwinkleSoft, 0.72)
    : withAlpha(Colors.LavenderPurple, 0.78);

  const sloganSegments = useMemo<RecessedTextSegment[]>(
    () => [
      {
        text: 'Regius',
        style: [
          isVeryNarrow ? styles.regiusHighlightCompact : styles.regiusHighlight,
          { color: regiusHighlightColor },
        ],
      },
      {
        text: ' •\nCrafted\nwith AI & Precision',
      },
    ],
    [isVeryNarrow, regiusHighlightColor],
  );

  const crownSize = isVeryNarrow
    ? ResponsivePixels.size100
    : ResponsivePixels.size130;

  return (
    <View style={styles.footerWatermarkWrapper} pointerEvents="box-none">
      <View
        style={[
          styles.watermarkContainer,
          isCompactLayout && styles.watermarkContainerCompact,
        ]}
      >
        {/* Crown doodle positioned around the slogan without covering it */}
        <View
          style={[
            styles.footerDoodleWrapper,
            isCompactLayout && styles.footerDoodleCompact,
          ]}
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden={true}
          importantForAccessibility="no-hide-descendants"
        >
          <SettingsWatermarkDoodleSvg width={crownSize} height={crownSize} />
        </View>

        {/* Recessed decorative slogan */}
        <View style={styles.footerTextBlock}>
          <RecessedText
            surface="canvas"
            segments={sloganSegments}
            style={[
              styles.footerWatermarkText,
              isVeryNarrow && styles.footerWatermarkTextCompact,
            ]}
            accessibilityLabel="Regius • Crafted with AI & Precision"
          />
        </View>
      </View>

      {/* Attribution */}
      <View style={styles.craftedWithRow}>
        <Text style={[styles.craftedWithText, { color: subtextColor }]}>
          Crafted with{' '}
        </Text>
        <Text style={styles.craftedWithHeart}>❤️</Text>
        <Text style={[styles.craftedWithText, { color: subtextColor }]}>
          {' '}
          in Ahmedabad, India
        </Text>
      </View>

      {/* Version info */}
      <Text
        style={[styles.versionText, { color: subtextColor }]}
        numberOfLines={1}
      >
        {`Version ${APP_METADATA.version}`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  footerWatermarkWrapper: {
    paddingHorizontal: ResponsivePixels.size16,
    marginTop: ResponsivePixels.size52,
    marginBottom: ResponsivePixels.size24,
  },
  watermarkContainer: {
    position: 'relative',
    minHeight: ResponsivePixels.size140,
  },
  watermarkContainerCompact: {
    minHeight: undefined,
  },
  footerDoodleWrapper: {
    position: 'absolute',
    top: -ResponsivePixels.size42,
    right: 0,
    zIndex: 0,
  },
  footerDoodleCompact: {
    position: 'relative',
    top: 0,
    alignSelf: 'flex-end',
    marginBottom: ResponsivePixels.size6,
  },
  footerTextBlock: {
    width: '100%',
    zIndex: 1,
  },
  footerWatermarkText: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size34,
    lineHeight: ResponsivePixels.size42,
    letterSpacing: -0.8,
  },
  footerWatermarkTextCompact: {
    fontSize: ResponsivePixels.size28,
    lineHeight: ResponsivePixels.size36,
    letterSpacing: -0.6,
  },
  regiusHighlight: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size44,
    lineHeight: ResponsivePixels.size50,
  },
  regiusHighlightCompact: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size36,
    lineHeight: ResponsivePixels.size42,
  },
  craftedWithRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: ResponsivePixels.size22,
  },
  craftedWithText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size14,
  },
  craftedWithHeart: {
    fontSize: ResponsivePixels.size13_5,
  },
  versionText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    opacity: 0.75,
    marginTop: ResponsivePixels.size6,
    textAlign: 'center',
    alignSelf: 'center',
  },
});

export default SettingsFooter;
