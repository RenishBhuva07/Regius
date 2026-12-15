import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Check, Lock, Info } from 'lucide-react-native';

import { Fonts } from '../../../Theme/fonts';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import { Typography } from '../../../Theme/Typographys';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import {
  ThemeOption,
  getThemeColorTokens,
  isLightColor,
} from '../../../Theme/ThemeContext';
import { ThemeMotifArtwork } from './ThemeMotifArtwork';

export interface ThemeHeroCardProps {
  browsedTheme: ThemeOption;
  isApplied: boolean;
  isUnlocked: boolean;
  onPressPaletteDetails?: (theme: ThemeOption) => void;
  detailsButtonRef?: React.RefObject<any>;
}

export const ThemeHeroCard: React.FC<ThemeHeroCardProps> = React.memo(
  ({
    browsedTheme,
    isApplied,
    isUnlocked,
    onPressPaletteDetails,
    detailsButtonRef,
  }) => {
    const tokens = getThemeColorTokens(browsedTheme.id);
    const canvasColor = tokens.Background;
    const surfaceColor = tokens.CardBackground;
    const canvasTextPrimary = tokens.CanvasTextPrimary || tokens.PrimaryText;
    const canvasTextSecondary =
      tokens.CanvasTextSecondary || tokens.SecondaryText;
    const surfaceTextPrimary = tokens.PrimaryText;
    const surfaceTextSecondary = tokens.SecondaryText;
    const borderColor = tokens.BorderLight;
    const accentColor = tokens.Accent;
    const isCanvasLight = isLightColor(canvasColor);
    const isAccentLight = isLightColor(accentColor);

    const statusLabel = !isApplied
      ? isUnlocked
        ? 'Previewing'
        : `Level ${browsedTheme.requiredTierLevel}`
      : null;

    return (
      <View style={styles.heroWrapper}>
        <View style={styles.cardShadowWrapper}>
          <View
            style={[
              styles.heroCardInner,
              {
                backgroundColor: canvasColor,
                borderColor: isCanvasLight
                  ? Colors.RingBorder
                  : withAlpha(Colors.PureWhite, 0.9),
              },
            ]}
          >
            <ThemeMotifArtwork
              themeId={browsedTheme.id}
              accentColor={accentColor}
              canvasColor={canvasColor}
            />

            {/* Header Row: Theme Name + Preview/Lock Indicator + Details */}
            <View style={styles.heroTopRow}>
              <View style={styles.heroTitleGroup}>
                <Text
                  style={[styles.heroThemeName, { color: canvasTextPrimary }]}
                  numberOfLines={2}
                >
                  {browsedTheme.name}
                </Text>
              </View>

              <View style={styles.heroTopRight}>
                {statusLabel ? (
                  <View
                    style={[
                      styles.previewStatePill,
                      {
                        backgroundColor: isCanvasLight
                          ? withAlpha(Colors.PureBlack, 0.06)
                          : withAlpha(Colors.PureWhite, 0.12),
                        borderColor: isCanvasLight
                          ? withAlpha(Colors.PureBlack, 0.12)
                          : withAlpha(Colors.PureWhite, 0.2),
                      },
                    ]}
                  >
                    {!isUnlocked && (
                      <Lock
                        size={ResponsivePixels.size11}
                        color={canvasTextPrimary}
                        strokeWidth={2.4}
                      />
                    )}
                    <Text
                      style={[
                        styles.previewStateText,
                        { color: canvasTextPrimary },
                      ]}
                    >
                      {statusLabel}
                    </Text>
                  </View>
                ) : null}

                {onPressPaletteDetails ? (
                  <TouchableOpacity
                    ref={detailsButtonRef}
                    activeOpacity={0.75}
                    onPress={() => onPressPaletteDetails(browsedTheme)}
                    style={[
                      styles.detailsIconBtn,
                      {
                        backgroundColor: isCanvasLight
                          ? withAlpha(Colors.PureBlack, 0.06)
                          : withAlpha(Colors.PureWhite, 0.12),
                        borderColor: isCanvasLight
                          ? withAlpha(Colors.PureBlack, 0.1)
                          : withAlpha(Colors.PureWhite, 0.18),
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`View palette details for ${browsedTheme.name}`}
                  >
                    <Info
                      size={ResponsivePixels.size14}
                      color={canvasTextPrimary}
                      strokeWidth={2.2}
                    />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            {/* Non-interactive "Today's Flow" Sample */}
            <View
              pointerEvents="none"
              accessibilityElementsHidden={true}
              importantForAccessibility="no-hide-descendants"
              style={styles.flowSampleWrap}
            >
              <View style={styles.flowHeaderRow}>
                <Text
                  style={[styles.flowSectionTitle, { color: canvasTextPrimary }]}
                >
                  Today’s Flow
                </Text>
                <Text
                  style={[
                    styles.flowSectionMeta,
                    { color: canvasTextSecondary },
                  ]}
                >
                  2 of 3 done
                </Text>
              </View>

              <View
                style={[
                  styles.flowSurfaceCard,
                  {
                    backgroundColor: surfaceColor,
                    borderColor: borderColor,
                  },
                ]}
              >
                <View style={styles.flowCardTopRow}>
                  <View
                    style={[
                      styles.flowCheckCircle,
                      { backgroundColor: accentColor },
                    ]}
                  >
                    <Check
                      size={ResponsivePixels.size11}
                      color={
                        isAccentLight ? Colors.DarkBackground : Colors.PureWhite
                      }
                      strokeWidth={3}
                    />
                  </View>

                  <View style={styles.flowTaskTextCol}>
                    <Text
                      style={[
                        styles.flowTaskTitle,
                        { color: surfaceTextPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      Morning Strategy Review
                    </Text>
                    <Text
                      style={[
                        styles.flowTaskMeta,
                        { color: surfaceTextSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      9:30 AM • Deep Work
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.flowAccentChip,
                      { backgroundColor: accentColor },
                    ]}
                  >
                    <Text
                      style={[
                        styles.flowAccentChipText,
                        {
                          color: isAccentLight
                            ? Colors.DarkBackground
                            : Colors.PureWhite,
                        },
                      ]}
                    >
                      Habit • 5d
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.flowProgressTrack,
                    {
                      backgroundColor: withAlpha(surfaceTextPrimary, 0.12),
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.flowProgressFill,
                      { backgroundColor: accentColor, width: '68%' },
                    ]}
                  />
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  heroWrapper: {
    paddingHorizontal: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size12,
  },
  cardShadowWrapper: {
    backgroundColor: Colors.NeroBlack,
    borderRadius: ResponsivePixels.size24,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  heroCardInner: {
    borderRadius: ResponsivePixels.size24,
    borderWidth: 4,
    padding: ResponsivePixels.size16,
    overflow: 'hidden',
    position: 'relative',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size14,
  },
  heroTitleGroup: {
    flex: 1,
  },
  heroThemeName: {
    ...Typography.h1RanadeBold,
    fontSize: ResponsivePixels.size22,
    lineHeight: ResponsivePixels.size28,
  },
  heroTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  previewStatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
  },
  previewStateText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
  },
  detailsIconBtn: {
    width: ResponsivePixels.size28,
    height: ResponsivePixels.size28,
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowSampleWrap: {
    gap: ResponsivePixels.size8,
  },
  flowHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: ResponsivePixels.size2,
  },
  flowSectionTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
  },
  flowSectionMeta: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
  },
  flowSurfaceCard: {
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
    padding: ResponsivePixels.size12,
    gap: ResponsivePixels.size10,
  },
  flowCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size10,
  },
  flowCheckCircle: {
    width: ResponsivePixels.size22,
    height: ResponsivePixels.size22,
    borderRadius: ResponsivePixels.size11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowTaskTextCol: {
    flex: 1,
  },
  flowTaskTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
  },
  flowTaskMeta: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
  },
  flowAccentChip: {
    paddingHorizontal: ResponsivePixels.size8,
    paddingVertical: ResponsivePixels.size3,
    borderRadius: ResponsivePixels.size12,
  },
  flowAccentChipText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size10,
  },
  flowProgressTrack: {
    height: ResponsivePixels.size5,
    borderRadius: ResponsivePixels.size3,
    overflow: 'hidden',
  },
  flowProgressFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size3,
  },
});

export default ThemeHeroCard;
