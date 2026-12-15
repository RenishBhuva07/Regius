import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {
  Database,
  HardDrive,
  ChevronRight,
} from 'lucide-react-native';
import { Typography } from '../../../Theme/Typographys';
import { Fonts } from '../../../Theme/fonts';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import {
  Colors as StaticColors,
  withAlpha,
} from '../../../Assets/StyleUtilities/Colors';
import { useSettingsTheme } from './types';
import { RegiusCopy } from '../../../Utils/regiusCopy';

interface StorageSectionProps {
  cloudSync?: boolean;
  onToggleCloudSync?: (val: boolean) => void;
  cacheSize?: string;
  cacheEntryCount?: number;
  isClearing?: boolean;
  onClearCachePress: () => void;
  onSyncNow?: () => Promise<void> | void;
}

export const StorageSection: React.FC<StorageSectionProps> = ({
  cacheEntryCount,
  isClearing = false,
  onClearCachePress,
}) => {
  const {
    isDarkMode,
    activeThemeId,
    cardBg,
    textPrimary,
    textSecondary,
    canvasTextPrimary,
    accent,
  } = useSettingsTheme();

  const hasEntries =
    typeof cacheEntryCount === 'number' ? cacheEntryCount > 0 : true;
  const isDisabled = isClearing || cacheEntryCount === 0;

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Database
            size={ResponsivePixels.size18}
            color={StaticColors.PrimaryBlue}
            strokeWidth={2.4}
          />
          <Text style={[styles.sectionTitle, { color: canvasTextPrimary }]}>
            {RegiusCopy.storage.sectionTitle}
          </Text>
        </View>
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
                : withAlpha(StaticColors.PrimaryBlue, 0.12),
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          disabled={isDisabled}
          style={[styles.settingItemRow, isDisabled && styles.rowDisabled]}
          onPress={onClearCachePress}
          accessibilityRole="button"
          accessibilityLabel={
            hasEntries
              ? RegiusCopy.storage.clearAudioTitle
              : `${RegiusCopy.storage.clearAudioTitle}, ${RegiusCopy.storage.emptyState}`
          }
          accessibilityState={{ disabled: isDisabled, busy: isClearing }}
        >
          <View style={styles.settingItemLeft}>
            <View
              style={[
                styles.iconSquare,
                {
                  backgroundColor: isDarkMode
                    ? StaticColors.CarbonSlate
                    : StaticColors.MindfulLightBg,
                },
              ]}
            >
              <HardDrive
                size={ResponsivePixels.size18}
                color={accent || StaticColors.PrimaryBlue}
                strokeWidth={2.2}
              />
            </View>
            <View style={styles.settingItemMeta}>
              <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                {RegiusCopy.storage.clearAudioTitle}
              </Text>
              <Text style={[styles.settingItemDesc, { color: textSecondary }]}>
                {hasEntries
                  ? RegiusCopy.storage.clearAudioDesc
                  : RegiusCopy.storage.emptyState}
              </Text>
            </View>
          </View>
          {hasEntries && (
            <View style={styles.settingItemRight}>
              <ChevronRight
                size={ResponsivePixels.size16}
                color={textSecondary}
                strokeWidth={2}
              />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ResponsivePixels.size12,
    marginTop: ResponsivePixels.size4,
  },
  sectionTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  sectionTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size17,
  },
  settingsGroupCard: {
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    paddingHorizontal: ResponsivePixels.size16,
    paddingVertical: ResponsivePixels.size6,
    marginBottom: ResponsivePixels.size24,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  settingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ResponsivePixels.size12,
    minHeight: ResponsivePixels.size48,
  },
  rowDisabled: {
    opacity: 0.65,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: ResponsivePixels.size12,
  },
  iconSquare: {
    width: ResponsivePixels.size38,
    height: ResponsivePixels.size38,
    borderRadius: ResponsivePixels.size12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingItemMeta: {
    flex: 1,
  },
  settingItemTitle: {
    ...Typography.bodyMediumPoppinsSemiBold,
    fontSize: ResponsivePixels.size14,
  },
  settingItemDesc: {
    ...Typography.bodySmallPoppinsRegular,
    fontSize: ResponsivePixels.size12,
    marginTop: ResponsivePixels.size2,
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
});

export default StorageSection;
