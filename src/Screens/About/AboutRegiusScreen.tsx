import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shield, Mail, ExternalLink, Heart } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { Fonts } from '../../Theme/fonts';
import { Colors } from '../../Assets/StyleUtilities/Colors';
import {
  SubScreenHeader,
  SUB_SCREEN_HEADER_HEIGHT,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useTheme } from '../../Theme/ThemeContext';
import { SettingsBackgroundSvg } from '../Settings/Components/SettingsBackgroundSvg';
import SettingsWatermarkDoodleSvg from '../Settings/Components/SettingsWatermarkDoodleSvg';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { RegiusCopy } from '../../Utils/regiusCopy';
import { APP_METADATA } from '../../Utils/appMetadata';

const PRIVACY_POLICY_URL = 'https://www.renishpatel.in/regius/privacy';
const SUPPORT_EMAIL_URL = 'mailto:code.renish@gmail.com?subject=Regius%20Feedback';

export const AboutRegiusScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  const bgMain =
    themeColors.Background ||
    (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
  const cardBg =
    themeColors.CardBackground ||
    (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
  const textPrimary =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.PureBlack);
  const textSecondary =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.SteelMist : Colors.SubtitleGray);
  const borderLight =
    themeColors.BorderLight ||
    (isDarkMode ? Colors.CarbonSlate : Colors.RingBorder);
  const accent = themeColors.Accent || Colors.LavenderPurple;

  const appVersion = APP_METADATA.version;
  const buildNumber = APP_METADATA.buildNumber;
  const platformLabel = APP_METADATA.platform;

  const handleOpenPrivacyPolicy = () => {
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => {
      Toast.show({
        type: 'info',
        text1: 'Privacy Policy',
        text2: PRIVACY_POLICY_URL,
      });
    });
  };

  const handleOpenFeedback = () => {
    Linking.openURL(SUPPORT_EMAIL_URL).catch(() => {
      Toast.show({
        type: 'info',
        text1: 'Share Feedback',
        text2: 'Email code.renish@gmail.com',
      });
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      <SettingsBackgroundSvg />

      <SubScreenHeader
        title="About Regius"
        subtitle="Your personal companion for progress"
        scrollY={scrollY}
        isScrolled={isScrolled}
        backAccessibilityLabel="Back to Settings"
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop:
              insets.top + SUB_SCREEN_HEADER_HEIGHT + ResponsivePixels.size16,
            paddingBottom: insets.bottom + ResponsivePixels.size40,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Brand Identity Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: cardBg, borderColor: borderLight },
          ]}
        >
          <View style={styles.brandCenter}>
            <SettingsWatermarkDoodleSvg
              width={ResponsivePixels.size64}
              height={ResponsivePixels.size64}
            />
            <Text style={[styles.brandName, { color: textPrimary }]}>
              {RegiusCopy.footer.brandName}
            </Text>
            <Text style={[styles.brandTagline, { color: accent }]}>
              {RegiusCopy.footer.headline}
            </Text>
            <Text style={[styles.philosophyText, { color: textSecondary }]}>
              Designed as a calm, thoughtful companion to help you organize your
              day, build steady momentum, and celebrate meaningful progress at
              your own pace.
            </Text>
          </View>
        </View>

        {/* Version & Build Metadata */}
        <View
          style={[
            styles.card,
            { backgroundColor: cardBg, borderColor: borderLight },
          ]}
        >
          <View style={styles.metaRow}>
            <Text style={[styles.metaLabel, { color: textSecondary }]}>
              Application Version
            </Text>
            <Text style={[styles.metaValue, { color: textPrimary }]}>
              {appVersion} (Build {buildNumber})
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: borderLight }]} />
          <View style={styles.metaRow}>
            <Text style={[styles.metaLabel, { color: textSecondary }]}>
              Platform
            </Text>
            <Text style={[styles.metaValue, { color: textPrimary }]}>
              {platformLabel}
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: borderLight }]} />
          <View style={styles.metaRow}>
            <Text style={[styles.metaLabel, { color: textSecondary }]}>
              Architecture
            </Text>
            <Text style={[styles.metaValue, { color: textPrimary }]}>
              Offline-first local storage
            </Text>
          </View>
        </View>

        {/* Legal & Contact */}
        <View
          style={[
            styles.card,
            { backgroundColor: cardBg, borderColor: borderLight },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.actionRow}
            onPress={handleOpenPrivacyPolicy}
            accessibilityRole="link"
            accessibilityLabel="Open Privacy Policy"
          >
            <View style={styles.actionLeft}>
              <Shield
                size={ResponsivePixels.size18}
                color={Colors.LuminousGreen}
                strokeWidth={2.2}
              />
              <Text style={[styles.actionTitle, { color: textPrimary }]}>
                Privacy Policy
              </Text>
            </View>
            <ExternalLink
              size={ResponsivePixels.size16}
              color={textSecondary}
              strokeWidth={2}
            />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: borderLight }]} />

          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.actionRow}
            onPress={handleOpenFeedback}
            accessibilityRole="button"
            accessibilityLabel="Share Feedback via email"
          >
            <View style={styles.actionLeft}>
              <Mail
                size={ResponsivePixels.size18}
                color={accent}
                strokeWidth={2.2}
              />
              <Text style={[styles.actionTitle, { color: textPrimary }]}>
                Share Feedback
              </Text>
            </View>
            <ExternalLink
              size={ResponsivePixels.size16}
              color={textSecondary}
              strokeWidth={2}
            />
          </TouchableOpacity>
        </View>

        {/* Developer Credit */}
        <View style={styles.creditsBlock}>
          <View style={styles.creditsRow}>
            <Text style={[styles.creditsText, { color: textSecondary }]}>
              Crafted with{' '}
            </Text>
            <Heart
              size={ResponsivePixels.size13}
              color={Colors.CrimsonPulse}
              fill={Colors.CrimsonPulse}
            />
            <Text style={[styles.creditsText, { color: textSecondary }]}>
              {' '}
              in Ahmedabad, India
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: ResponsivePixels.size16,
    gap: ResponsivePixels.size16,
  },
  card: {
    borderRadius: ResponsivePixels.size22,
    borderWidth: 1.5,
    padding: ResponsivePixels.size18,
  },
  brandCenter: {
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  brandName: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size24,
    marginTop: ResponsivePixels.size6,
  },
  brandTagline: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
  },
  philosophyText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size20,
    textAlign: 'center',
    marginTop: ResponsivePixels.size6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ResponsivePixels.size10,
  },
  metaLabel: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13,
  },
  metaValue: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
  },
  divider: {
    height: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ResponsivePixels.size12,
    minHeight: ResponsivePixels.size44,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
  },
  actionTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
  },
  creditsBlock: {
    alignItems: 'center',
    marginTop: ResponsivePixels.size8,
  },
  creditsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  creditsText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
  },
});

export default AboutRegiusScreen;
