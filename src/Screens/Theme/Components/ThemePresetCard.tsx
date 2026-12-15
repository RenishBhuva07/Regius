import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Lock } from 'lucide-react-native';

import { Fonts } from '../../../Theme/fonts';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import {
  ThemeOption,
  getThemeColorTokens,
  getThemeFourSwatches,
  isLightColor,
} from '../../../Theme/ThemeContext';

export interface ThemePresetCardProps {
  theme: ThemeOption;
  isBrowsed: boolean;
  isApplied: boolean;
  isUnlocked: boolean;
  isDarkMode: boolean;
  cardBg: string;
  borderLight: string;
  textPrimary: string;
  textSecondary: string;
  browsedOutlineColor: string;
  tileWidth?: number | string;
  onSelectPreview: (theme: ThemeOption) => void;
}

export const ThemePresetCard: React.FC<ThemePresetCardProps> = React.memo(
  ({
    theme,
    isBrowsed,
    isApplied,
    isUnlocked,
    isDarkMode,
    cardBg,
    borderLight,
    textPrimary,
    textSecondary,
    browsedOutlineColor,
    onSelectPreview,
  }) => {
    const tokens = getThemeColorTokens(theme.id);
    const previewCanvas = tokens.Background;
    const previewSurface = tokens.CardBackground;
    const previewAccent = tokens.Accent;
    const previewFg = tokens.PrimaryText;
    const previewBorder = tokens.BorderLight;
    const isPreviewCanvasLight = isLightColor(previewCanvas);
    const swatchHexes = getThemeFourSwatches(theme.id).map(s => s.hex);

    const a11yParts = [theme.name];
    if (isApplied) a11yParts.push('Active');
    if (isBrowsed) a11yParts.push('Selected for preview');
    if (!isUnlocked) {
      a11yParts.push(`Locked, unlocks at Level ${theme.requiredTierLevel}`);
    }

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onSelectPreview(theme)}
        style={[
          styles.tile,
          {
            backgroundColor: cardBg,
            borderColor: isBrowsed ? browsedOutlineColor : borderLight,
            borderWidth: isBrowsed ? 2.5 : 1,
            shadowColor: isBrowsed
              ? browsedOutlineColor
              : isDarkMode
              ? Colors.PureBlack
              : withAlpha(Colors.LavenderPurple, 0.12),
            shadowOpacity: isBrowsed ? 0.22 : 0.08,
          },
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: isBrowsed }}
        accessibilityLabel={a11yParts.join(', ')}
      >
        {/* Decorative Miniature Preview */}
        <View
          accessibilityElementsHidden={true}
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.miniPreviewCanvas,
            {
              backgroundColor: previewCanvas,
              borderColor: isPreviewCanvasLight
                ? withAlpha(Colors.PureBlack, 0.08)
                : withAlpha(Colors.PureWhite, 0.12),
            },
          ]}
        >
          <View
            style={[
              styles.miniSurfaceCard,
              {
                backgroundColor: previewSurface,
                borderColor: previewBorder,
              },
            ]}
          >
            <View style={styles.miniTopRow}>
              <View
                style={[styles.miniDot, { backgroundColor: previewAccent }]}
              />
              <View
                style={[
                  styles.miniTitleBar,
                  { backgroundColor: withAlpha(previewFg, 0.72) },
                ]}
              />
              <View
                style={[styles.miniChip, { backgroundColor: previewAccent }]}
              />
            </View>
            <View
              style={[
                styles.miniProgressTrack,
                { backgroundColor: withAlpha(previewFg, 0.14) },
              ]}
            >
              <View
                style={[
                  styles.miniProgressFill,
                  { backgroundColor: previewAccent },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Decorative Four-Swatch Strip: Canvas, Surface, Accent, Foreground */}
        <View
          accessibilityElementsHidden={true}
          importantForAccessibility="no-hide-descendants"
          style={styles.swatchStrip}
        >
          {swatchHexes.map((hex, index) => (
            <View
              key={`${theme.id}-swatch-${index}`}
              style={[
                styles.swatchPill,
                {
                  backgroundColor: hex,
                  borderColor: isLightColor(hex)
                    ? withAlpha(Colors.PureBlack, 0.18)
                    : withAlpha(Colors.PureWhite, 0.24),
                },
              ]}
            />
          ))}
        </View>

        {/* Tile Footer: Name + Single Status Treatment */}
        <View style={styles.tileBody}>
          <Text
            style={[styles.themeName, { color: textPrimary }]}
            numberOfLines={2}
          >
            {theme.name}
          </Text>

          {isApplied ? (
            <View style={styles.statusRow}>
              <Badge label="Active" variant="green" size="sm" uppercase={false} />
            </View>
          ) : !isUnlocked ? (
            <View style={styles.lockedRow}>
              <Lock
                size={ResponsivePixels.size11}
                color={textSecondary}
                strokeWidth={2.3}
              />
              <Text
                style={[styles.lockedText, { color: textSecondary }]}
                numberOfLines={2}
              >
                Unlocks at Level {theme.requiredTierLevel}
              </Text>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: ResponsivePixels.size18,
    padding: ResponsivePixels.size10,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
    gap: ResponsivePixels.size10,
  },
  miniPreviewCanvas: {
    height: ResponsivePixels.size76,
    borderRadius: ResponsivePixels.size12,
    borderWidth: 1,
    padding: ResponsivePixels.size8,
    justifyContent: 'flex-end',
  },
  miniSurfaceCard: {
    borderRadius: ResponsivePixels.size8,
    borderWidth: 1,
    padding: ResponsivePixels.size7,
    gap: ResponsivePixels.size6,
  },
  miniTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
  },
  miniDot: {
    width: ResponsivePixels.size7,
    height: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size3_5,
  },
  miniTitleBar: {
    flex: 1,
    height: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size2,
  },
  miniChip: {
    width: ResponsivePixels.size14,
    height: ResponsivePixels.size5,
    borderRadius: ResponsivePixels.size2_5,
  },
  miniProgressTrack: {
    height: ResponsivePixels.size3,
    borderRadius: ResponsivePixels.size1_5,
    overflow: 'hidden',
  },
  miniProgressFill: {
    width: '66%',
    height: '100%',
    borderRadius: ResponsivePixels.size1_5,
  },
  swatchStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  swatchPill: {
    flex: 1,
    height: ResponsivePixels.size12,
    borderRadius: ResponsivePixels.size6,
    borderWidth: 1,
  },
  tileBody: {
    gap: ResponsivePixels.size6,
    paddingHorizontal: ResponsivePixels.size2,
  },
  themeName: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size17,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
  },
  lockedText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size14,
    flexShrink: 1,
  },
});

export default ThemePresetCard;
