import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
  Platform,
  Vibration,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Lock,
  HardDrive,
  FileText,
  Sparkles,
  ShieldCheck,
  Volume2,
  Mic,
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { Fonts } from '../../Theme/fonts';
import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import { Badge } from '../../Common/Badge';
import {
  SubScreenHeader,
  SUB_SCREEN_HEADER_HEIGHT,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useTheme } from '../../Theme/ThemeContext';
import { KokoroTTSService } from '../../Services/Kokoro/KokoroTTSService';
import { SettingsBackgroundSvg } from '../Settings/Components/SettingsBackgroundSvg';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';

const HEADER_HEIGHT = SUB_SCREEN_HEADER_HEIGHT;
const PRIVACY_POLICY_URL = 'https://www.renishpatel.in/regius/privacy';

export const PrivacySecurityScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const themeAccent = themeColors.Accent || Colors.LavenderPurple;

  // Scroll tracking for reactive header layer
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  const handleClearCache = async () => {
    Vibration.vibrate(25);
    Alert.alert(
      'Clear Voice Cache',
      'This removes locally cached speech audio entries. Your voice preferences, tasks, habits, and reminders stay intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Cache',
          style: 'destructive',
          onPress: async () => {
            await KokoroTTSService.clearCache();
            Toast.show({
              type: 'success',
              text1: 'Voice Cache Cleared',
              text2: 'Cached speech audio removed. Preferences kept.',
            });
          },
        },
      ],
    );
  };

  const handleOpenPrivacyPolicy = () => {
    Vibration.vibrate(15);
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => {
      Toast.show({
        type: 'info',
        text1: 'Privacy Policy',
        text2: PRIVACY_POLICY_URL,
      });
    });
  };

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
  const surfaceAlt =
    themeColors.SurfaceAlt ||
    (isDarkMode ? Colors.DarkSurfaceAlt : Colors.CreamSurfaceAlt);

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      {/* Luxury Background Artwork */}
      <SettingsBackgroundSvg />

      {/* Scroll-Reactive Header */}
      <SubScreenHeader
        title="Privacy & Local Data"
        subtitle="Local Storage & On-Device Processing"
        scrollY={scrollY}
        isScrolled={isScrolled}
        badge={{ label: 'LOCAL ONLY', variant: 'green' }}
        backAccessibilityLabel="Back to Settings"
      />

      {/* Main Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + HEADER_HEIGHT + ResponsivePixels.size14,
            paddingBottom: insets.bottom + ResponsivePixels.size48,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Cryptographic Vault */}
        <View style={styles.heroCardShadowWrapper}>
          <View style={styles.heroCard}>
            <View style={styles.heroHeaderRow}>
              <View style={styles.heroTagRow}>
                <Sparkles
                  size={ResponsivePixels.size13}
                  color={Colors.LuminousGreen}
                  strokeWidth={2.4}
                />
                <Text style={styles.heroTagText}>LOCAL DEVICE STORAGE</Text>
              </View>
              <Badge label="OFFLINE" variant="green" size="sm" />
            </View>

            <View style={styles.heroMainRow}>
              <View style={styles.heroShieldCircle}>
                <ShieldCheck
                  size={ResponsivePixels.size28}
                  color={Colors.LuminousGreen}
                  strokeWidth={2.4}
                />
              </View>
              <View style={styles.heroDetails}>
                <Text style={styles.heroTitle}>Stored Locally on Your Device</Text>
                <Text style={styles.heroSubtitle}>
                  Your tasks, reminders, habits, and profile stay on this device
                  in local storage. Spoken replies use Android on-device TTS
                  when available and fall back to text.
                </Text>
              </View>
            </View>

            <View style={styles.heroDivider} />

            {/* 3-Column Local Architecture Metrics */}
            <View style={styles.heroPillarsRow}>
              <View style={styles.pillarItem}>
                <View style={styles.pillarIconCircle}>
                  <HardDrive
                    size={ResponsivePixels.size14}
                    color={Colors.LuminousGreen}
                    strokeWidth={2.2}
                  />
                </View>
                <Text style={styles.pillarTitle}>Local Storage</Text>
                <Text style={styles.pillarSub}>Device Only</Text>
              </View>

              <View style={styles.pillarSeparator} />

              <View style={styles.pillarItem}>
                <View style={styles.pillarIconCircle}>
                  <Volume2 size={ResponsivePixels.size14} color={themeAccent} strokeWidth={2.2} />
                </View>
                <Text style={styles.pillarTitle}>On-Device TTS</Text>
                <Text style={styles.pillarSub}>Text Fallback</Text>
              </View>

              <View style={styles.pillarSeparator} />

              <View style={styles.pillarItem}>
                <View style={styles.pillarIconCircle}>
                  <Mic
                    size={ResponsivePixels.size14}
                    color={Colors.AccentYellow}
                    strokeWidth={2.2}
                  />
                </View>
                <Text style={styles.pillarTitle}>Tap / Typed Sia</Text>
                <Text style={styles.pillarSub}>No Wake Word</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Local Storage & Voice Cache */}
        <Text style={[styles.sectionHeading, { color: textSecondary }]}>
          LOCAL DATA & CACHE
        </Text>

        <View
          style={[
            styles.settingsGroupCard,
            {
              backgroundColor: cardBg,
              borderColor: borderLight,
            },
          ]}
        >
          {/* Clear Voice Cache */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.actionRow}
            onPress={handleClearCache}
          >
            <View style={styles.actionLeft}>
              <View
                style={[
                  styles.iconSquare,
                  {
                    backgroundColor: isDarkMode
                      ? Colors.VaultOrangeDarkBg
                      : Colors.EventLightBg,
                  },
                ]}
              >
                <Lock
                  size={ResponsivePixels.size18}
                  color={Colors.AccentAmber}
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.actionMeta}>
                <Text style={[styles.actionTitle, { color: textPrimary }]}>
                  Clear Voice Cache
                </Text>
                <Text style={[styles.actionDesc, { color: textSecondary }]}>
                  Remove cached speech audio without resetting voice preferences
                </Text>
              </View>
            </View>
            <Badge label="CLEAN" variant="orange" size="sm" />
          </TouchableOpacity>

          <View style={[styles.itemDivider, { backgroundColor: borderLight }]} />

          {/* Privacy Policy */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.actionRow}
            onPress={handleOpenPrivacyPolicy}
            accessibilityRole="link"
            accessibilityLabel="Open Privacy Policy"
          >
            <View style={styles.actionLeft}>
              <View
                style={[
                  styles.iconSquare,
                  {
                    backgroundColor: isDarkMode
                      ? Colors.VaultGreenDarkBg
                      : Colors.WellnessLightBg,
                  },
                ]}
              >
                <FileText
                  size={ResponsivePixels.size18}
                  color={Colors.GreenGracious}
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.actionMeta}>
                <Text style={[styles.actionTitle, { color: textPrimary }]}>
                  Privacy Policy
                </Text>
                <Text style={[styles.actionDesc, { color: textSecondary }]}>
                  Read how Regius handles local data and permissions
                </Text>
              </View>
            </View>
            <Badge label="WEB" variant="neutral" size="sm" />
          </TouchableOpacity>
        </View>

        {/* Factual Storage Footer */}
        <View
          style={[
            styles.legalCard,
            {
              backgroundColor: surfaceAlt,
              borderColor: borderLight,
            },
          ]}
        >
          <FileText size={ResponsivePixels.size18} color={textSecondary} strokeWidth={2} />
          <Text style={[styles.legalText, { color: textSecondary }]}>
            In this offline release, Regius does not sync data to cloud servers
            or run background wake-word listening. Tap-to-talk uses Android
            on-device speech recognition when supported, and typed commands
            always work locally.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default PrivacySecurityScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: ResponsivePixels.size16,
  },
  /* 2-Layer Hero Bento */
  heroCardShadowWrapper: {
    borderRadius: ResponsivePixels.size24,
    backgroundColor: Colors.NeroBlack,
    marginBottom: ResponsivePixels.size16,
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 18,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  heroCard: {
    backgroundColor: Colors.NeroBlack,
    borderRadius: ResponsivePixels.size24,
    borderWidth: 4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
    overflow: 'hidden',
    padding: ResponsivePixels.size18,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ResponsivePixels.size12,
  },
  heroTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  heroTagText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size10,
    color: Colors.LuminousGreen,
    letterSpacing: 1,
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size14,
  },
  heroShieldCircle: {
    width: ResponsivePixels.size48,
    height: ResponsivePixels.size48,
    borderRadius: ResponsivePixels.size24,
    backgroundColor: Colors.VaultGreenDarkBg,
    borderWidth: 1.5,
    borderColor: withAlpha(Colors.LuminousGreen, 0.4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDetails: {
    flex: 1,
  },
  heroTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size19,
    color: Colors.PureWhite,
    letterSpacing: -0.4,
    lineHeight: ResponsivePixels.size24,
    marginBottom: ResponsivePixels.size4,
  },
  heroSubtitle: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.SteelMist,
    lineHeight: ResponsivePixels.size17,
  },
  heroDivider: {
    height: 1,
    backgroundColor: withAlpha(Colors.PureWhite, 0.1),
    marginBottom: ResponsivePixels.size14,
  },
  heroPillarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillarItem: {
    flex: 1,
    alignItems: 'center',
  },
  pillarIconCircle: {
    width: ResponsivePixels.size28,
    height: ResponsivePixels.size28,
    borderRadius: ResponsivePixels.size14,
    backgroundColor: Colors.VaultPillarDarkBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ResponsivePixels.size6,
  },
  pillarTitle: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.PureWhite,
    marginBottom: ResponsivePixels.size1,
    textAlign: 'center',
  },
  pillarSub: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size10,
    color: Colors.SteelMist,
    textAlign: 'center',
  },
  pillarSeparator: {
    width: 1,
    height: ResponsivePixels.size32,
    backgroundColor: withAlpha(Colors.PureWhite, 0.12),
  },
  sectionHeading: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    letterSpacing: 0.8,
    marginBottom: ResponsivePixels.size10,
    marginLeft: ResponsivePixels.size2,
  },
  /* Settings group card */
  settingsGroupCard: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1.5,
    padding: ResponsivePixels.size14,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: ResponsivePixels.size20,
  },
  settingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ResponsivePixels.size6,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: ResponsivePixels.size10,
    gap: ResponsivePixels.size12,
  },
  iconSquare: {
    width: ResponsivePixels.size42,
    height: ResponsivePixels.size42,
    borderRadius: ResponsivePixels.size21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingItemMeta: {
    flex: 1,
  },
  settingItemTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size2,
  },
  settingItemDesc: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size15,
  },
  itemDivider: {
    height: 1,
    marginVertical: ResponsivePixels.size10,
  },
  /* Action row */
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ResponsivePixels.size6,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: ResponsivePixels.size10,
    gap: ResponsivePixels.size12,
  },
  actionMeta: {
    flex: 1,
  },
  actionTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size2,
  },
  actionDesc: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size15,
  },
  /* Legal footer */
  legalCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ResponsivePixels.size10,
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
    padding: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size10,
  },
  legalText: {
    flex: 1,
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size17,
  },
});
