import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  Platform,
} from 'react-native';
import { Fonts } from '../Theme/fonts';
import { Colors } from '../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../Assets/StyleUtilities/ResponsivePixels';
import FlowBadgePatternSvg from '../Screens/Dashboard/Components/FlowBadgePatternSvg';
import { useAppTheme } from '../Theme/useAppTheme';
import { OrnateAddButton } from './OrnateAddButton';

export interface FlowSectionSheetProps {
  title: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  backgroundSvg?: React.ReactNode;
  onPressAdd?: () => void;
  addAccessibilityLabel?: string;
  children: React.ReactNode;
  bottomPadding?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export const FlowSectionSheet: React.FC<FlowSectionSheetProps> = React.memo(
  ({
    title,
    subtitle,
    backgroundSvg,
    onPressAdd,
    addAccessibilityLabel = 'Add item',
    children,
    bottomPadding = ResponsivePixels.size130,
    containerStyle,
  }) => {
    const { isDarkMode, activeThemeId, surfaceAlt, borderLight } = useAppTheme();
    const isSandSheet = activeThemeId === 'cyprus_sand';

    return (
      <View
        style={[
          styles.sectionContainer,
          containerStyle,
          isDarkMode &&
            !isSandSheet && {
              backgroundColor: surfaceAlt,
              borderTopColor: borderLight,
              borderLeftColor: borderLight,
              borderRightColor: borderLight,
            },
          isSandSheet && {
            backgroundColor: Colors.CyprusSandPaper,
            borderTopColor: Colors.PureWhite,
            borderLeftColor: Colors.CyprusSandAlt,
            borderRightColor: Colors.CyprusSandAlt,
          },
          { paddingBottom: bottomPadding },
        ]}
      >
        {/* Background decorative SVG filigree */}
        {backgroundSvg && (
          <View style={styles.backgroundSvgWrapper} pointerEvents="none">
            {backgroundSvg}
          </View>
        )}

        {/* Section Header Crest Badge centered on top edge */}
        <View style={styles.flowHeaderBadge}>
          <FlowBadgePatternSvg />
          {typeof title === 'string' ? (
            <Text style={styles.flowTitle} numberOfLines={1}>
              {title}
            </Text>
          ) : (
            title
          )}
          {subtitle &&
            (typeof subtitle === 'string' ? (
              <Text style={styles.flowSubtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : (
              subtitle
            ))}
        </View>

        {/* Floating '+' action button straddling top-right edge in symmetry with header crest */}
        {onPressAdd && (
          <OrnateAddButton
            shape="circle"
            onPress={onPressAdd}
            accessibilityLabel={addAccessibilityLabel}
            hitSlop={{
              top: ResponsivePixels.size8,
              bottom: ResponsivePixels.size8,
              left: ResponsivePixels.size8,
              right: ResponsivePixels.size8,
            }}
            containerStyle={styles.floatingAddBtn}
          />
        )}

        {/* Inner Content */}
        {children}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  sectionContainer: {
    backgroundColor: Colors.CreamSurfaceAlt,
    borderTopLeftRadius: ResponsivePixels.size32,
    borderTopRightRadius: ResponsivePixels.size32,
    paddingTop: ResponsivePixels.size36,
    paddingHorizontal: 0,
    position: 'relative',
    marginTop: ResponsivePixels.size24,
    borderWidth: 1.5,
    borderTopColor: Colors.PureWhite,
    borderLeftColor: Colors.CreamBorderSubtle,
    borderRightColor: Colors.CreamBorderSubtle,
    borderBottomWidth: 0,
    ...Platform.select({
      ios: {
        shadowColor: Colors.DarkBackground,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  backgroundSvgWrapper: {
    ...StyleSheet.absoluteFill,
    borderTopLeftRadius: ResponsivePixels.size32,
    borderTopRightRadius: ResponsivePixels.size32,
    overflow: 'hidden',
  },
  flowHeaderBadge: {
    position: 'absolute',
    top: -ResponsivePixels.size24,
    alignSelf: 'center',
    backgroundColor: Colors.NeroBlack,
    paddingHorizontal: ResponsivePixels.size22,
    paddingVertical: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    borderTopColor: Colors.DarkBevelTop,
    borderLeftColor: Colors.DarkBorder,
    borderRightColor: Colors.DarkBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.DarkBevelAbyss,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.DarkShadowAnchor,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 20,
    overflow: 'hidden',
  },
  flowTitle: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size14_5,
    color: Colors.PureWhite,
    letterSpacing: -0.1,
    textAlign: 'center',
  },
  flowSubtitle: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10_5,
    color: Colors.CoolSilverSubtitle,
    marginTop: ResponsivePixels.size1,
    textAlign: 'center',
  },
  floatingAddBtn: {
    position: 'absolute',
    top: -ResponsivePixels.size21,
    right: ResponsivePixels.size18,
    zIndex: 20,
  },
});

export default FlowSectionSheet;
