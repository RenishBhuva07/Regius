import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { Bell, Volume2, ChevronRight } from 'lucide-react-native';
import { Typography } from '../../../Theme/Typographys';
import { Fonts } from '../../../Theme/fonts';
import {
  Colors as StaticColors,
  withAlpha,
} from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { useSettingsTheme } from './types';
import { RegiusCopy } from '../../../Utils/regiusCopy';
import { NotificationPermissionStatus } from '../../../Services/Reminders/ReminderNotificationService';

interface AiWorkflowSectionProps {
  smartCategorization?: boolean;
  onToggleSmartCategorization?: (val: boolean) => void;
  morningBriefing?: boolean;
  onToggleMorningBriefing?: (val: boolean) => void;
  notificationsEnabled: boolean;
  notificationStatus?: NotificationPermissionStatus;
  onToggleNotifications: (val: boolean) => void;
  onOpenSystemNotificationSettings?: () => void;
  voiceRemindersEnabled?: boolean;
  onToggleVoiceReminders?: (val: boolean) => void;
  speechAvailable?: boolean;
}

export const AiWorkflowSection: React.FC<AiWorkflowSectionProps> = ({
  notificationsEnabled,
  onToggleNotifications,
  onOpenSystemNotificationSettings,
  voiceRemindersEnabled = true,
  onToggleVoiceReminders,
  speechAvailable = true,
}) => {
  const {
    isDarkMode,
    activeThemeId,
    cardBg,
    textPrimary,
    textSecondary,
    canvasTextPrimary,
    borderLight,
    accent,
  } = useSettingsTheme();

  const handleOpenSettings =
    onOpenSystemNotificationSettings ||
    (() => onToggleNotifications(!notificationsEnabled));

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Bell
            size={ResponsivePixels.size18}
            color={StaticColors.AccentGreen}
            strokeWidth={2.4}
          />
          <Text style={[styles.sectionTitle, { color: canvasTextPrimary }]}>
            {RegiusCopy.notifications.sectionTitle}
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
                : withAlpha(StaticColors.AccentGreen, 0.12),
          },
        ]}
      >
        {/* Notifications Switch Row */}
        <View style={styles.rowBlock}>
          <View style={styles.settingItemRow}>
            <View style={styles.settingItemLeft}>
              <View
                style={[
                  styles.iconSquare,
                  {
                    backgroundColor: isDarkMode
                      ? StaticColors.CarbonSlate
                      : StaticColors.WellnessLightBg,
                  },
                ]}
              >
                <Bell
                  size={ResponsivePixels.size18}
                  color={
                    isDarkMode
                      ? StaticColors.AccentGreen
                      : StaticColors.GreenGracious
                  }
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.settingItemMeta}>
                <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                  {RegiusCopy.notifications.rowTitle}
                </Text>
                <Text
                  style={[styles.settingItemDesc, { color: textSecondary }]}
                >
                  {RegiusCopy.notifications.rowDesc}
                </Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={onToggleNotifications}
              trackColor={{
                false: StaticColors.FogGrey,
                true: StaticColors.AccentGreen,
              }}
              thumbColor={StaticColors.PureWhite}
              accessibilityLabel={RegiusCopy.notifications.rowTitle}
              accessibilityState={{ checked: notificationsEnabled }}
            />
          </View>

          {!notificationsEnabled && (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleOpenSettings}
              style={styles.subtleHelperRow}
              accessibilityRole="button"
              accessibilityLabel={RegiusCopy.notifications.systemSettingsHint}
            >
              <Text
                style={[
                  styles.subtleHelperText,
                  { color: accent || StaticColors.LavenderPurple },
                ]}
              >
                {RegiusCopy.notifications.systemSettingsHint}
              </Text>
              <ChevronRight
                size={ResponsivePixels.size13}
                color={accent || StaticColors.LavenderPurple}
                strokeWidth={2.2}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.itemDivider, { backgroundColor: borderLight }]} />

        {/* Spoken Reminders Switch Row */}
        <View style={styles.rowBlock}>
          <View style={styles.settingItemRow}>
            <View style={styles.settingItemLeft}>
              <View
                style={[
                  styles.iconSquare,
                  {
                    backgroundColor: isDarkMode
                      ? StaticColors.CarbonSlate
                      : StaticColors.WorkLightBg,
                  },
                ]}
              >
                <Volume2
                  size={ResponsivePixels.size18}
                  color={StaticColors.AccentYellow}
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.settingItemMeta}>
                <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                  {RegiusCopy.notifications.spokenRemindersTitle}
                </Text>
                <Text
                  style={[styles.settingItemDesc, { color: textSecondary }]}
                >
                  {RegiusCopy.notifications.spokenRemindersDesc}
                </Text>
              </View>
            </View>
            <Switch
              value={voiceRemindersEnabled}
              onValueChange={onToggleVoiceReminders}
              trackColor={{
                false: StaticColors.FogGrey,
                true: StaticColors.AccentYellow,
              }}
              thumbColor={StaticColors.PureWhite}
              accessibilityLabel={RegiusCopy.notifications.spokenRemindersTitle}
              accessibilityState={{ checked: voiceRemindersEnabled }}
            />
          </View>

          {!speechAvailable && (
            <View style={styles.subtleInfoBlock}>
              <Text
                style={[styles.subtleInfoText, { color: textSecondary }]}
              >
                {RegiusCopy.notifications.spokenUnavailableInfo}
              </Text>
            </View>
          )}
        </View>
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
  rowBlock: {
    paddingVertical: ResponsivePixels.size2,
  },
  settingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ResponsivePixels.size12,
    minHeight: ResponsivePixels.size48,
    gap: ResponsivePixels.size8,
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
  subtleHelperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
    paddingLeft: ResponsivePixels.size50,
    paddingBottom: ResponsivePixels.size10,
    minHeight: ResponsivePixels.size32,
  },
  subtleHelperText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
  },
  subtleInfoBlock: {
    paddingLeft: ResponsivePixels.size50,
    paddingBottom: ResponsivePixels.size10,
  },
  subtleInfoText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    opacity: 0.85,
  },
  itemDivider: {
    height: 1,
    marginLeft: ResponsivePixels.size50,
  },
});

export default AiWorkflowSection;
