import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  PixelRatio,
} from 'react-native';
import { Check, Palette, ChevronRight } from 'lucide-react-native';
import { Fonts } from '../../../Theme/fonts';
import {
  Colors as StaticColors,
  withAlpha,
} from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { HeaderActionButton } from '../../../Common/HeaderActionButton';
import { useSettingsTheme } from './types';
import {
  useTheme,
  getThemeColorTokens,
  getThemeFourSwatches,
  isLightColor,
} from '../../../Theme/ThemeContext';
import { ThemeMotifArtwork } from '../../Theme/Components/ThemeMotifArtwork';
import { RegiusCopy } from '../../../Utils/regiusCopy';

const THEME_PERSONALITIES: Record<string, string> = {
  classic_light: 'Soft, warm and timeless.',
  classic_dark: 'Deep obsidian calm for focused nights.',
  cyprus_sand: 'Sunlit sand paired with deep cyprus teal.',
  emerald_velvet: 'Rich forest emerald with crisp mint clarity.',
  celestial_azure: 'Calm midnight sapphire with soft sky accents.',
  obsidian_gold: 'Jet-black elegance accented with warm gold.',
};

export type HapticIntensity = 'subtle' | 'medium' | 'crisp';

interface AppearanceSectionProps {
  hapticFeedback?: boolean;
  onToggleHapticFeedback?: (val: boolean) => void;
  hapticIntensity?: HapticIntensity;
  onChangeHapticIntensity?: (intensity: HapticIntensity) => void;
  onOpenLanguage?: () => void;
  onOpenMilestones?: () => void;
  onOpenTheme?: () => void;
}

export const AppearanceSection: React.FC<AppearanceSectionProps> = ({
  onOpenTheme,
}) => {
  const { width: windowWidth } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();
  const isCompactLayout = windowWidth < 360 || fontScale >= 1.25;

  const {
    isDarkMode,
    cardBg,
    textPrimary,
    textSecondary,
    canvasTextPrimary,
    borderLight,
    surfaceAlt,
  } = useSettingsTheme();
  const { activeThemeId, themePresets, isThemeHydrated } = useTheme();

  const activeTheme = useMemo(
    () => themePresets.find(t => t.id === activeThemeId) || themePresets[0],
    [activeThemeId, themePresets],
  );

  const isHydrated = isThemeHydrated !== false;
  const activeTokens = useMemo(
    () => getThemeColorTokens(activeTheme.id),
    [activeTheme.id],
  );
  const swatchHexes = useMemo(
    () => getThemeFourSwatches(activeTheme.id).map(s => s.hex),
    [activeTheme.id],
  );
  const isPreviewCanvasLight = isLightColor(activeTokens.Background);
  const themeDescription =
    THEME_PERSONALITIES[activeTheme.id] ||
    'A calm, crafted atmosphere for your day.';

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Palette
            size={ResponsivePixels.size18}
            color={StaticColors.AccentYellow}
            strokeWidth={2.4}
          />
          <Text
            style={[styles.sectionTitle, { color: canvasTextPrimary }]}
            numberOfLines={2}
          >
            {RegiusCopy.appearance.sectionTitle}
          </Text>
        </View>

        <HeaderActionButton
          label={RegiusCopy.appearance.exploreAction}
          icon={ChevronRight}
          iconPosition="right"
          onPress={() => onOpenTheme?.()}
          accessibilityLabel={RegiusCopy.appearance.exploreAction}
        />
      </View>

      <View
        style={[
          styles.settingsGroupCard,
          {
            backgroundColor: cardBg,
            borderColor:
              activeThemeId === 'cyprus_sand'
                ? StaticColors.CyprusBorderDarkCard
                : isDarkMode
                ? withAlpha(StaticColors.PureWhite, 0.12)
                : StaticColors.PureWhite,
            borderBottomColor:
              activeThemeId === 'cyprus_sand'
                ? StaticColors.SandstoneBorder
                : isDarkMode
                ? StaticColors.DarkSurfaceDeep
                : StaticColors.WarmStoneBorder,
            shadowColor:
              activeThemeId === 'cyprus_sand'
                ? withAlpha(StaticColors.CyprusTeal, 0.16)
                : isDarkMode
                ? StaticColors.PureBlack
                : withAlpha(StaticColors.LavenderPurple, 0.12),
          },
        ]}
      >
        {/* Applied Theme Summary */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onOpenTheme?.()}
          accessibilityRole="button"
          accessibilityLabel={`${activeTheme.name}. ${themeDescription} ${RegiusCopy.appearance.inUseLabel}. Tap to explore themes.`}
          style={[
            styles.summaryCard,
            { backgroundColor: surfaceAlt, borderColor: borderLight },
          ]}
        >
          {isHydrated ? (
            <View
              style={[
                styles.summaryBody,
                isCompactLayout && styles.summaryBodyStacked,
              ]}
            >
              {/* Leading Decorative Miniature Today's Flow Preview */}
              <View
                accessibilityElementsHidden={true}
                importantForAccessibility="no-hide-descendants"
                style={[
                  styles.miniPreviewCanvas,
                  isCompactLayout && styles.miniPreviewCanvasStacked,
                  {
                    backgroundColor: activeTokens.Background,
                    borderColor: isPreviewCanvasLight
                      ? withAlpha(StaticColors.PureBlack, 0.1)
                      : withAlpha(StaticColors.PureWhite, 0.14),
                  },
                ]}
              >
                <ThemeMotifArtwork
                  themeId={activeTheme.id}
                  accentColor={activeTokens.Accent}
                  canvasColor={activeTokens.Background}
                />

                <View
                  style={[
                    styles.miniFlowSurface,
                    {
                      backgroundColor: activeTokens.CardBackground,
                      borderColor: activeTokens.BorderLight,
                    },
                  ]}
                >
                  <View style={styles.miniFlowRow}>
                    <View
                      style={[
                        styles.miniFlowDot,
                        { backgroundColor: activeTokens.Accent },
                      ]}
                    />
                    <View
                      style={[
                        styles.miniFlowTitleBar,
                        {
                          backgroundColor: withAlpha(
                            activeTokens.PrimaryText,
                            0.74,
                          ),
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.miniFlowChip,
                        { backgroundColor: activeTokens.Accent },
                      ]}
                    />
                  </View>
                  <View
                    style={[
                      styles.miniFlowTrack,
                      {
                        backgroundColor: withAlpha(
                          activeTokens.PrimaryText,
                          0.14,
                        ),
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.miniFlowFill,
                        { backgroundColor: activeTokens.Accent },
                      ]}
                    />
                  </View>
                </View>
              </View>

              {/* Trailing Theme Identity, Active Label, and 4 Swatches */}
              <View style={styles.identityCol}>
                <View style={styles.identityHeader}>
                  <Text
                    style={[styles.themeName, { color: textPrimary }]}
                    numberOfLines={2}
                  >
                    {activeTheme.name}
                  </Text>
                  <Text
                    style={[
                      styles.themeDescription,
                      { color: textSecondary },
                    ]}
                    numberOfLines={2}
                  >
                    {themeDescription}
                  </Text>
                  <View style={styles.activeBadgeRow}>
                    <Check
                      size={ResponsivePixels.size13}
                      color={StaticColors.LuminousGreen}
                      strokeWidth={2.6}
                    />
                    <Text
                      style={[
                        styles.activeLabel,
                        { color: StaticColors.LuminousGreen },
                      ]}
                    >
                      {RegiusCopy.appearance.inUseLabel}
                    </Text>
                  </View>
                </View>

                {/* Decorative 4-Swatch Strip: Canvas, Surface, Accent, Foreground */}
                <View
                  accessibilityElementsHidden={true}
                  importantForAccessibility="no-hide-descendants"
                  style={styles.swatchStrip}
                >
                  {swatchHexes.map((hex, index) => (
                    <View
                      key={`${activeTheme.id}-settings-swatch-${index}`}
                      style={[
                        styles.swatchPill,
                        {
                          backgroundColor: hex,
                          borderColor: isLightColor(hex)
                            ? withAlpha(StaticColors.PureBlack, 0.18)
                            : withAlpha(StaticColors.PureWhite, 0.26),
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.hydratingPlaceholder} />
          )}
        </TouchableOpacity>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size12,
    marginTop: ResponsivePixels.size4,
  },
  sectionTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    flexShrink: 1,
  },
  sectionTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size17,
    flexShrink: 1,
  },
  settingsGroupCard: {
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size24,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  summaryCard: {
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  summaryBody: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: ResponsivePixels.size12,
    gap: ResponsivePixels.size12,
  },
  summaryBodyStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  miniPreviewCanvas: {
    width: ResponsivePixels.size108,
    height: ResponsivePixels.size68,
    borderRadius: ResponsivePixels.size12,
    borderWidth: 1,
    padding: ResponsivePixels.size8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    position: 'relative',
  },
  miniPreviewCanvasStacked: {
    width: '100%',
    height: ResponsivePixels.size76,
  },
  miniFlowSurface: {
    borderRadius: ResponsivePixels.size8,
    borderWidth: 1,
    padding: ResponsivePixels.size6,
    gap: ResponsivePixels.size5,
  },
  miniFlowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
  },
  miniFlowDot: {
    width: ResponsivePixels.size6,
    height: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size3,
  },
  miniFlowTitleBar: {
    flex: 1,
    height: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size2,
  },
  miniFlowChip: {
    width: ResponsivePixels.size12,
    height: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size2,
  },
  miniFlowTrack: {
    height: ResponsivePixels.size3,
    borderRadius: ResponsivePixels.size1_5,
    overflow: 'hidden',
  },
  miniFlowFill: {
    width: '68%',
    height: '100%',
    borderRadius: ResponsivePixels.size1_5,
  },
  identityCol: {
    flex: 1,
    justifyContent: 'space-between',
    gap: ResponsivePixels.size10,
  },
  identityHeader: {
    gap: ResponsivePixels.size3,
  },
  themeName: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
    lineHeight: ResponsivePixels.size21,
  },
  themeDescription: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size16,
  },
  activeBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
  },
  activeLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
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
  hydratingPlaceholder: {
    height: ResponsivePixels.size92,
  },
});

export default AppearanceSection;
