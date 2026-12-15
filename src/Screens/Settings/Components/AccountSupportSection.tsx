import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import {
  Shield,
  HelpCircle,
  ChevronRight,
  LogOut,
  FileText,
  MessageSquare,
  Info,
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { Typography } from '../../../Theme/Typographys';
import { Fonts } from '../../../Theme/fonts';
import {
  Colors as StaticColors,
  withAlpha,
} from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { useSettingsTheme } from './types';
import { RegiusCopy } from '../../../Utils/regiusCopy';

const PRIVACY_POLICY_URL = 'https://www.renishpatel.in/regius/privacy';
const FEEDBACK_MAILTO_URL =
  'mailto:code.renish@gmail.com?subject=Regius%20Feedback';

interface AccountSupportSectionProps {
  isAuthenticated?: boolean;
  profileEmail?: string;
  onSignOutPress?: () => void;
  onHelpFaqPress?: () => void;
  onPrivacySecurityPress?: () => void;
  onAboutPress?: () => void;
  onSubscriptionPress?: () => void;
}

export const AccountSupportSection: React.FC<AccountSupportSectionProps> = ({
  isAuthenticated = false,
  onSignOutPress,
  onHelpFaqPress,
  onPrivacySecurityPress,
  onAboutPress,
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
  const themeAccent = accent || StaticColors.LavenderPurple;

  const handleOpenPrivacyPolicy = () => {
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => {
      Toast.show({
        type: 'info',
        text1: RegiusCopy.helpPrivacy.privacyPolicyTitle,
        text2: PRIVACY_POLICY_URL,
      });
    });
  };

  const handleShareFeedback = () => {
    Linking.openURL(FEEDBACK_MAILTO_URL).catch(() => {
      Toast.show({
        type: 'info',
        text1: RegiusCopy.helpPrivacy.shareFeedbackTitle,
        text2: 'Email code.renish@gmail.com',
      });
    });
  };

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Shield
            size={ResponsivePixels.size18}
            color={themeAccent}
            strokeWidth={2.4}
          />
          <Text style={[styles.sectionTitle, { color: canvasTextPrimary }]}>
            {RegiusCopy.helpPrivacy.sectionTitle}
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
                : withAlpha(StaticColors.LavenderPurple, 0.12),
          },
        ]}
      >
        {/* Help Center */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.settingItemRow}
          accessibilityRole="button"
          accessibilityLabel={RegiusCopy.helpPrivacy.helpCenterTitle}
          onPress={() => {
            if (onHelpFaqPress) {
              onHelpFaqPress();
            } else {
              Toast.show({
                type: 'info',
                text2: RegiusCopy.helpPrivacy.helpCenterTitle,
              });
            }
          }}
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
              <HelpCircle
                size={ResponsivePixels.size18}
                color={themeAccent}
                strokeWidth={2.2}
              />
            </View>
            <View style={styles.settingItemMeta}>
              <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                {RegiusCopy.helpPrivacy.helpCenterTitle}
              </Text>
              <Text style={[styles.settingItemDesc, { color: textSecondary }]}>
                {RegiusCopy.helpPrivacy.helpCenterDesc}
              </Text>
            </View>
          </View>
          <ChevronRight
            size={ResponsivePixels.size16}
            color={textSecondary}
            strokeWidth={2}
          />
        </TouchableOpacity>

        <View style={[styles.itemDivider, { backgroundColor: borderLight }]} />

        {/* Privacy & Your Data */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.settingItemRow}
          accessibilityRole="button"
          accessibilityLabel={RegiusCopy.helpPrivacy.privacyTitle}
          onPress={() => {
            if (onPrivacySecurityPress) {
              onPrivacySecurityPress();
            } else {
              Toast.show({
                type: 'info',
                text2: RegiusCopy.helpPrivacy.privacyTitle,
              });
            }
          }}
        >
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
              <Shield
                size={ResponsivePixels.size18}
                color={StaticColors.LuminousGreen}
                strokeWidth={2.2}
              />
            </View>
            <View style={styles.settingItemMeta}>
              <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                {RegiusCopy.helpPrivacy.privacyTitle}
              </Text>
              <Text style={[styles.settingItemDesc, { color: textSecondary }]}>
                {RegiusCopy.helpPrivacy.privacyDesc}
              </Text>
            </View>
          </View>
          <ChevronRight
            size={ResponsivePixels.size16}
            color={textSecondary}
            strokeWidth={2}
          />
        </TouchableOpacity>

        <View style={[styles.itemDivider, { backgroundColor: borderLight }]} />

        {/* Privacy Policy */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.settingItemRow}
          accessibilityRole="link"
          accessibilityLabel={RegiusCopy.helpPrivacy.privacyPolicyTitle}
          onPress={handleOpenPrivacyPolicy}
        >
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
              <FileText
                size={ResponsivePixels.size18}
                color={StaticColors.LuminousGreen}
                strokeWidth={2.2}
              />
            </View>
            <View style={styles.settingItemMeta}>
              <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                {RegiusCopy.helpPrivacy.privacyPolicyTitle}
              </Text>
              <Text style={[styles.settingItemDesc, { color: textSecondary }]}>
                {RegiusCopy.helpPrivacy.privacyPolicyDesc}
              </Text>
            </View>
          </View>
          <ChevronRight
            size={ResponsivePixels.size16}
            color={textSecondary}
            strokeWidth={2}
          />
        </TouchableOpacity>

        <View style={[styles.itemDivider, { backgroundColor: borderLight }]} />

        {/* Share Feedback */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.settingItemRow}
          accessibilityRole="button"
          accessibilityLabel={RegiusCopy.helpPrivacy.shareFeedbackTitle}
          onPress={handleShareFeedback}
        >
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
              <MessageSquare
                size={ResponsivePixels.size18}
                color={StaticColors.AccentYellow}
                strokeWidth={2.2}
              />
            </View>
            <View style={styles.settingItemMeta}>
              <Text style={[styles.settingItemTitle, { color: textPrimary }]}>
                {RegiusCopy.helpPrivacy.shareFeedbackTitle}
              </Text>
              <Text style={[styles.settingItemDesc, { color: textSecondary }]}>
                {RegiusCopy.helpPrivacy.shareFeedbackDesc}
              </Text>
            </View>
          </View>
          <ChevronRight
            size={ResponsivePixels.size16}
            color={textSecondary}
            strokeWidth={2}
          />
        </TouchableOpacity>

        {onAboutPress && (
          <>
            <View
              style={[styles.itemDivider, { backgroundColor: borderLight }]}
            />
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.settingItemRow}
              accessibilityRole="button"
              accessibilityLabel={RegiusCopy.helpPrivacy.aboutTitle}
              onPress={onAboutPress}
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
                  <Info
                    size={ResponsivePixels.size18}
                    color={themeAccent}
                    strokeWidth={2.2}
                  />
                </View>
                <View style={styles.settingItemMeta}>
                  <Text
                    style={[styles.settingItemTitle, { color: textPrimary }]}
                  >
                    {RegiusCopy.helpPrivacy.aboutTitle}
                  </Text>
                  <Text
                    style={[styles.settingItemDesc, { color: textSecondary }]}
                  >
                    {RegiusCopy.helpPrivacy.aboutDesc}
                  </Text>
                </View>
              </View>
              <ChevronRight
                size={ResponsivePixels.size16}
                color={textSecondary}
                strokeWidth={2}
              />
            </TouchableOpacity>
          </>
        )}

        {isAuthenticated && onSignOutPress ? (
          <>
            <View
              style={[styles.itemDivider, { backgroundColor: borderLight }]}
            />
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.settingItemRow}
              onPress={onSignOutPress}
              accessibilityRole="button"
              accessibilityLabel="Sign Out"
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
                  <LogOut
                    size={ResponsivePixels.size18}
                    color={StaticColors.CrimsonPulse}
                    strokeWidth={2.2}
                  />
                </View>
                <View style={styles.settingItemMeta}>
                  <Text
                    style={[
                      styles.settingItemTitle,
                      { color: StaticColors.CrimsonPulse },
                    ]}
                  >
                    Sign Out
                  </Text>
                  <Text
                    style={[styles.settingItemDesc, { color: textSecondary }]}
                  >
                    End current session on this device
                  </Text>
                </View>
              </View>
              <ChevronRight
                size={ResponsivePixels.size16}
                color={textSecondary}
                strokeWidth={2}
              />
            </TouchableOpacity>
          </>
        ) : null}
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
  itemDivider: {
    height: 1,
    marginLeft: ResponsivePixels.size50,
  },
});

export default AccountSupportSection;
