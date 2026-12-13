import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { Fonts } from '../Theme/fonts';
import { useAppTheme } from '../Theme/useAppTheme';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';
import { ScreenQuoteKey, useDailyQuote } from '../Services/DailyQuotes';
import { RecessedText } from './RecessedText';

export type DailyQuoteSurface = 'sheet' | 'canvas';

export interface DailyQuoteFooterProps {
  screen: ScreenQuoteKey;
  doodle: React.ReactNode;
  surface?: DailyQuoteSurface;
  attribution?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

const DEFAULT_ATTRIBUTION =
  'Crafted for mindful productivity • Ahmedabad, India';

// Shared bottom daily quote watermark footer with recessed letterpress typography.
export const DailyQuoteFooter: React.FC<DailyQuoteFooterProps> = React.memo(
  ({
    screen,
    doodle,
    surface = 'sheet',
    attribution = DEFAULT_ATTRIBUTION,
    containerStyle,
  }) => {
    const dailyQuote = useDailyQuote(screen);
    const { width, fontScale } = useWindowDimensions();
    const { sheetWatermarkSubtext, canvasWatermarkSubtext } = useAppTheme();

    const subtextColor =
      surface === 'canvas' ? canvasWatermarkSubtext : sheetWatermarkSubtext;

    // Give the quote full width and stack the doodle below on narrow viewports or large text.
    const isCompactLayout = width < 365 || fontScale >= 1.25;
    const isVeryNarrow = width < 320;

    return (
      <View
        style={[styles.footerWatermarkWrapper, containerStyle]}
        pointerEvents="box-none"
      >
        <View
          style={[
            styles.footerWatermarkRow,
            isCompactLayout && styles.footerWatermarkColumn,
          ]}
        >
          <View
            style={[
              styles.footerTextBlock,
              isCompactLayout && styles.footerTextBlockCompact,
            ]}
          >
            <RecessedText
              surface={surface}
              style={[
                styles.footerWatermarkText,
                isVeryNarrow && styles.footerWatermarkTextNarrow,
              ]}
            >
              {dailyQuote}
            </RecessedText>

            <View style={styles.craftedWithRow}>
              {typeof attribution === 'string' ? (
                <Text style={[styles.craftedWithText, { color: subtextColor }]}>
                  {attribution}
                </Text>
              ) : (
                attribution
              )}
            </View>
          </View>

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
            {doodle}
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  footerWatermarkWrapper: {
    paddingLeft: ResponsivePixels.size10,
    paddingRight: ResponsivePixels.size16,
    marginTop: ResponsivePixels.size20,
    marginBottom: ResponsivePixels.size20,
  },
  footerWatermarkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  footerWatermarkColumn: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  footerTextBlock: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  footerTextBlockCompact: {
    flex: 0,
    width: '100%',
  },
  footerWatermarkText: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size34,
    lineHeight: ResponsivePixels.size42,
    letterSpacing: -0.8,
  },
  footerWatermarkTextNarrow: {
    fontSize: ResponsivePixels.size28,
    lineHeight: ResponsivePixels.size36,
    letterSpacing: -0.6,
  },
  craftedWithRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: ResponsivePixels.size18,
  },
  craftedWithText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size14,
  },
  footerDoodleWrapper: {
    marginLeft: ResponsivePixels.size8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: ResponsivePixels.size6,
  },
  footerDoodleCompact: {
    marginLeft: 0,
    marginTop: ResponsivePixels.size12,
    alignSelf: 'flex-end',
  },
});

export default DailyQuoteFooter;
