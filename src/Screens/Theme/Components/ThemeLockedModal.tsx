import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  useWindowDimensions,
  PixelRatio,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, Lock, X, Check, Trophy } from 'lucide-react-native';

import { Fonts } from '../../../Theme/fonts';
import { Typography } from '../../../Theme/Typographys';
import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import CustomButton from '../../../Common/CustomButton';
import { RegiusCoinIcon } from '../../../Common/RegiusCoinIcon';
import {
  ThemeOption,
  getThemeColorTokens,
  getThemeFourSwatches,
  isLightColor,
} from '../../../Theme/ThemeContext';
import { MilestoneTier } from '../../../Context/MilestoneContext';
import { formatCoins } from '../../../Services/Milestone/MilestoneService';
import { ThemeMotifArtwork } from './ThemeMotifArtwork';

export interface ThemeLockedModalProps {
  visible: boolean;
  theme: ThemeOption | null;
  isApplied: boolean;
  isUnlocked: boolean;
  isApplying?: boolean;
  applyError?: string | null;
  allTiers: MilestoneTier[];
  totalCoins: number;
  isDarkMode: boolean;
  cardBg?: string;
  surfaceAlt?: string;
  borderLight?: string;
  textPrimary?: string;
  textSecondary?: string;
  buttonBg?: string;
  buttonText?: string;
  onClose: () => void;
  onApplyTheme?: (theme: ThemeOption) => void;
  onOpenMilestones: () => void;
}

export const ThemeLockedModal: React.FC<ThemeLockedModalProps> = React.memo(
  ({
    visible,
    theme,
    isApplied,
    isUnlocked,
    isApplying = false,
    applyError = null,
    allTiers,
    totalCoins,
    isDarkMode,
    cardBg: cardBgProp,
    surfaceAlt: surfaceAltProp,
    borderLight: borderLightProp,
    textPrimary: textPrimaryProp,
    textSecondary: textSecondaryProp,
    buttonBg: buttonBgProp,
    buttonText: buttonTextProp,
    onClose,
    onApplyTheme,
    onOpenMilestones,
  }) => {
    const insets = useSafeAreaInsets();
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const fontScale = PixelRatio.getFontScale();

    if (!theme) return null;

    const cardBg =
      cardBgProp ??
      (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
    const textPrimary =
      textPrimaryProp ?? (isDarkMode ? Colors.PureWhite : Colors.PureBlack);
    const textSecondary =
      textSecondaryProp ?? (isDarkMode ? Colors.SteelMist : Colors.SubtitleGray);
    const borderLight =
      borderLightProp ?? (isDarkMode ? Colors.CarbonSlate : Colors.RingBorder);
    const surfaceAlt =
      surfaceAltProp ??
      (isDarkMode ? Colors.DarkSurfaceAlt : Colors.CreamSurfaceAlt);
    const buttonBg =
      buttonBgProp ??
      (isDarkMode ? Colors.PureWhite : Colors.MidnightCharcoal);
    const buttonText =
      buttonTextProp ?? (isDarkMode ? Colors.PureBlack : Colors.PureWhite);

    const previewTokens = getThemeColorTokens(theme.id);
    const headerBg = previewTokens.Background;
    const headerAccent = previewTokens.Accent;
    const headerTextPrimary =
      previewTokens.CanvasTextPrimary || previewTokens.PrimaryText;
    const headerTextSecondary =
      previewTokens.CanvasTextSecondary || previewTokens.SecondaryText;
    const isHeaderLight = isLightColor(headerBg);

    const paletteSamples = getThemeFourSwatches(theme.id);

    const isTwoByTwo = windowWidth < 360 || fontScale >= 1.25;
    const reqTier =
      theme.requiredTierLevel > 0
        ? allTiers.find(t => t.level === theme.requiredTierLevel)
        : undefined;
    const hasCoinRequirement = Boolean(reqTier && reqTier.minCoins > 0);
    const minCoins = reqTier?.minCoins ?? 0;
    const progressPercent = hasCoinRequirement
      ? Math.min(100, Math.round((totalCoins / minCoins) * 100))
      : 0;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View
          style={[
            styles.modalOverlay,
            {
              paddingTop: Math.max(insets.top, ResponsivePixels.size20),
              paddingBottom: Math.max(insets.bottom, ResponsivePixels.size20),
            },
          ]}
        >
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: cardBg,
                borderColor: borderLight,
                maxHeight: windowHeight - insets.top - insets.bottom - 40,
              },
            ]}
          >
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              {/* Theme-Colored Hero Header */}
              <View
                style={[
                  styles.showcaseHeader,
                  {
                    backgroundColor: headerBg,
                    borderBottomColor: isHeaderLight
                      ? withAlpha(Colors.PureBlack, 0.08)
                      : withAlpha(Colors.PureWhite, 0.12),
                  },
                ]}
              >
                <ThemeMotifArtwork
                  themeId={theme.id}
                  accentColor={headerAccent}
                  canvasColor={headerBg}
                />

                <View style={styles.headerTopRow}>
                  <View style={styles.headerTitleCol}>
                    <Text
                      style={[styles.modalTitle, { color: headerTextPrimary }]}
                    >
                      {theme.name}
                    </Text>
                    <Text
                      style={[styles.modalDesc, { color: headerTextSecondary }]}
                    >
                      {theme.tagline}
                    </Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.75}
                    style={[
                      styles.modalCloseBtn,
                      {
                        backgroundColor: isHeaderLight
                          ? withAlpha(Colors.PureBlack, 0.08)
                          : withAlpha(Colors.PureWhite, 0.14),
                      },
                    ]}
                    onPress={onClose}
                    accessibilityRole="button"
                    accessibilityLabel="Close palette details"
                  >
                    <X
                      size={ResponsivePixels.size18}
                      color={headerTextPrimary}
                      strokeWidth={2.2}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Palette Composition */}
              <View style={styles.bodySection}>
                <Text style={[styles.sectionLabel, { color: textSecondary }]}>
                  Palette colors
                </Text>

                <View
                  style={[
                    styles.samplesGrid,
                    isTwoByTwo && styles.samplesGridTwoByTwo,
                    {
                      backgroundColor: surfaceAlt,
                      borderColor: borderLight,
                    },
                  ]}
                >
                  {paletteSamples.map(sample => {
                    const hexUpper = sample.hex.toUpperCase();
                    return (
                      <View
                        key={sample.label}
                        style={[
                          styles.sampleItem,
                          isTwoByTwo && styles.sampleItemTwoByTwo,
                        ]}
                      >
                        <View
                          style={[
                            styles.sampleSwatch,
                            {
                              backgroundColor: sample.hex,
                              borderColor: isLightColor(sample.hex)
                                ? withAlpha(Colors.PureBlack, 0.18)
                                : withAlpha(Colors.PureWhite, 0.28),
                            },
                          ]}
                        />
                        <Text
                          style={[styles.sampleRole, { color: textSecondary }]}
                        >
                          {sample.label}
                        </Text>
                        <Text
                          style={[styles.sampleHex, { color: textPrimary }]}
                          numberOfLines={1}
                        >
                          {hexUpper}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {/* Single Access State & Primary Action */}
                {isApplied ? (
                  <View
                    style={[
                      styles.currentThemeRow,
                      {
                        backgroundColor: surfaceAlt,
                        borderColor: borderLight,
                      },
                    ]}
                    accessibilityRole="text"
                    accessibilityLabel={`${theme.name} is your current theme`}
                  >
                    <CheckCircle2
                      size={ResponsivePixels.size16}
                      color={Colors.LuminousGreen}
                      strokeWidth={2.4}
                    />
                    <Text
                      style={[styles.currentThemeText, { color: textPrimary }]}
                    >
                      Current theme
                    </Text>
                  </View>
                ) : isUnlocked ? (
                  <View style={styles.actionSection}>
                    {onApplyTheme ? (
                      <TouchableOpacity
                        activeOpacity={0.85}
                        disabled={isApplying}
                        onPress={() => onApplyTheme(theme)}
                        style={[
                          styles.primaryApplyBtn,
                          {
                            backgroundColor: buttonBg,
                            opacity: isApplying ? 0.7 : 1,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Apply ${theme.name} theme`}
                      >
                        {isApplying ? (
                          <ActivityIndicator size="small" color={buttonText} />
                        ) : (
                          <Check
                            size={ResponsivePixels.size16}
                            color={buttonText}
                            strokeWidth={2.5}
                          />
                        )}
                        <Text
                          style={[
                            styles.primaryApplyBtnText,
                            { color: buttonText },
                          ]}
                        >
                          {isApplying ? 'Applying...' : 'Apply theme'}
                        </Text>
                      </TouchableOpacity>
                    ) : null}

                    {applyError ? (
                      <Text
                        style={styles.errorText}
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                      >
                        {applyError}
                      </Text>
                    ) : null}
                  </View>
                ) : (
                  <View style={styles.actionSection}>
                    <View
                      style={[
                        styles.statusBox,
                        {
                          backgroundColor: surfaceAlt,
                          borderColor: borderLight,
                        },
                      ]}
                    >
                      <View style={styles.lockedHeaderRow}>
                        <Lock
                          size={ResponsivePixels.size14}
                          color={Colors.AccentYellow}
                          strokeWidth={2.4}
                        />
                        <Text
                          style={[styles.statusTitle, { color: textPrimary }]}
                        >
                          {reqTier
                            ? `Level ${reqTier.level} • ${reqTier.title}`
                            : 'Milestone Reward'}
                        </Text>
                      </View>

                      {hasCoinRequirement ? (
                        <>
                          <View style={styles.coinProgressRow}>
                            <View style={styles.coinLabelRow}>
                              <RegiusCoinIcon size={ResponsivePixels.size13} />
                              <Text
                                style={[
                                  styles.coinText,
                                  { color: textSecondary },
                                ]}
                              >
                                {formatCoins(totalCoins)}
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.coinText,
                                { color: textSecondary },
                              ]}
                            >
                              Req: {formatCoins(minCoins)}
                            </Text>
                          </View>

                          <View
                            style={[
                              styles.progressTrack,
                              {
                                backgroundColor: isDarkMode
                                  ? withAlpha(Colors.PureWhite, 0.12)
                                  : withAlpha(Colors.PureBlack, 0.12),
                              },
                            ]}
                          >
                            <View
                              style={[
                                styles.progressFill,
                                { width: `${progressPercent}%` },
                              ]}
                            />
                          </View>
                        </>
                      ) : (
                        <Text
                          style={[styles.statusMeta, { color: textSecondary }]}
                        >
                          Unlock this palette along your milestone journey.
                        </Text>
                      )}
                    </View>

                    <CustomButton
                      title="View Milestone Journey"
                      onPress={onOpenMilestones}
                      variant="outlined"
                      icon="Trophy"
                    />
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: withAlpha(Colors.PureBlack, 0.65),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size20,
  },
  modalCard: {
    width: '100%',
    maxWidth: ResponsivePixels.size400,
    borderRadius: ResponsivePixels.size24,
    borderWidth: 1.5,
    overflow: 'hidden',
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 10,
  },
  modalScrollContent: {
    flexGrow: 1,
  },
  showcaseHeader: {
    paddingHorizontal: ResponsivePixels.size20,
    paddingTop: ResponsivePixels.size20,
    paddingBottom: ResponsivePixels.size18,
    borderBottomWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size12,
  },
  headerTitleCol: {
    flex: 1,
    gap: ResponsivePixels.size4,
  },
  modalTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size22,
    lineHeight: ResponsivePixels.size28,
  },
  modalDesc: {
    ...Typography.bodySmallPoppinsRegular,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size17,
  },
  modalCloseBtn: {
    width: ResponsivePixels.size32,
    height: ResponsivePixels.size32,
    borderRadius: ResponsivePixels.size16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodySection: {
    padding: ResponsivePixels.size20,
    gap: ResponsivePixels.size14,
  },
  sectionLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
  },
  samplesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: ResponsivePixels.size12,
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
    gap: ResponsivePixels.size8,
  },
  samplesGridTwoByTwo: {
    flexWrap: 'wrap',
  },
  sampleItem: {
    flex: 1,
    alignItems: 'center',
    gap: ResponsivePixels.size4,
  },
  sampleItemTwoByTwo: {
    flex: 0,
    width: '47%',
    paddingVertical: ResponsivePixels.size4,
  },
  sampleSwatch: {
    width: ResponsivePixels.size36,
    height: ResponsivePixels.size36,
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1.5,
  },
  sampleRole: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10,
  },
  sampleHex: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size10_5,
  },
  actionSection: {
    gap: ResponsivePixels.size12,
  },
  statusBox: {
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size12,
    gap: ResponsivePixels.size6,
  },
  currentThemeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size24,
    borderWidth: 1,
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size11,
  },
  currentThemeText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
  },
  errorText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    color: Colors.MoltenRust,
    textAlign: 'center',
  },
  appliedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  lockedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  statusTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
  },
  statusMeta: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    marginLeft: 'auto',
  },
  coinProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: ResponsivePixels.size2,
  },
  coinLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
  },
  coinText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
  },
  progressTrack: {
    height: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size3,
    overflow: 'hidden',
    marginTop: ResponsivePixels.size2,
  },
  progressFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size3,
    backgroundColor: Colors.AccentYellow,
  },
  primaryApplyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size8,
    paddingVertical: ResponsivePixels.size13,
    borderRadius: ResponsivePixels.size28,
  },
  primaryApplyBtnText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
  },
});

export default ThemeLockedModal;
