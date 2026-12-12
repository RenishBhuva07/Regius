import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {
  Database,
  Trash2,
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

interface StorageSectionProps {
  cloudSync?: boolean;
  onToggleCloudSync?: (val: boolean) => void;
  cacheSize?: string;
  onClearCachePress: () => void;
  onSyncNow?: () => Promise<void> | void;
}

export const StorageSection: React.FC<StorageSectionProps> = ({
  onClearCachePress,
}) => {
  const {
    isDarkMode,
    activeThemeId,
    cardBg,
    textPrimary,
    textSecondary,
    canvasTextPrimary,
  } = useSettingsTheme();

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
            Local Storage & Cache
          </Text>
        </View>
      </View>

      {/* 3D Tactile Settings Bento Card */}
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
        {/* Clear Voice Cache Row */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.settingItemRow}
          onPress={onClearCachePress}
          accessibilityRole="button"
          accessibilityLabel="Clear Voice Cache"
        >
          <View style={styles.settingItemLeft}>
            <View
              style={[
                styles.iconSquare,
                {
                  backgroundColor: isDarkMode
                    ? StaticColors.CarbonSlate
                    : StaticColors.VoiceBellaBg,
                },
              ]}
            >
              <Trash2
                size={ResponsivePixels.size18}
                color={StaticColors.CrimsonPulse}
                strokeWidth={2.2}
              />
            </View>
            <View style={styles.settingItemMeta}>
              <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                Clear Voice Cache
              </Text>
              <Text style={[styles.settingItemDesc, { color: textSecondary }]}>
                Remove cached speech audio without resetting voice preferences
              </Text>
            </View>
          </View>
          <View style={styles.settingItemRight}>
            <ChevronRight size={ResponsivePixels.size16} color={textSecondary} strokeWidth={2} />
          </View>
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
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
    flex: 1,
    paddingRight: ResponsivePixels.size10,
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
    fontSize: ResponsivePixels.size11,
    marginTop: ResponsivePixels.size1,
  },
  syncPillContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    marginBottom: ResponsivePixels.size8,
    marginTop: ResponsivePixels.size2,
  },
  lastSyncedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  lastSyncedPillText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
  },
  syncNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
    backgroundColor: StaticColors.PrimaryBlue,
    borderColor: StaticColors.PureWhite,
    borderWidth: 1,
    borderBottomWidth: 2.2,
    borderBottomColor: StaticColors.PrimaryBlueBevel,
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size5_5,
    borderRadius: ResponsivePixels.size16,
    shadowColor: StaticColors.PrimaryBlue,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
    elevation: 3,
  },
  syncNowBtnDisabled: {
    opacity: 0.55,
  },
  syncNowBtnText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    color: StaticColors.PureWhite,
    letterSpacing: 0.2,
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  cachePill: {
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size3_5,
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    borderBottomWidth: 2,
    shadowColor: StaticColors.PureBlack,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.1,
    shadowRadius: 2.5,
    elevation: 2,
  },
  cachePillText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    color: StaticColors.CrimsonPulse,
  },
  itemDivider: {
    height: 1,
    width: '100%',
  },
});

export default StorageSection;
