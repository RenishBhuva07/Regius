import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Vibration,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import {
  Lock,
  Sparkles,
  Palette,
  CheckCircle2,
  Crown,
  Compass,
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { Fonts } from '../../Theme/fonts';
import { useTheme } from '../../Theme/ThemeContext';
import { useMilestones } from '../../Context/MilestoneContext';
import {
  formatCoins,
  MilestoneService,
  MILESTONE_TIERS,
} from '../../Services/Milestone/MilestoneService';
import { Badge } from '../../Common/Badge';
import CustomButton from '../../Common/CustomButton';
import { RegiusCoinIcon } from '../../Common/RegiusCoinIcon';
import { MilestoneEmblem } from '../../Common/MilestoneEmblem';
import {
  SubScreenHeader,
  SUB_SCREEN_HEADER_HEIGHT,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { MilestoneBadgeState, ThreeDStatusBadge } from './Components/ThreeDStatusBadge';
import {
  Level7CrownVisualState,
  Level7SummitCrown,
} from './Components/Level7SummitCrown';
import { HeaderPatternSvg } from '../Dashboard/Components/HeaderPatternSvg';

export interface MilestoneDetailsScreenRouteParams {
  checkpointId: string;
}

export const MilestoneDetailsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const navigation = useNavigation<any>();
  const route =
    useRoute<RouteProp<{ params: MilestoneDetailsScreenRouteParams }, 'params'>>();

  const checkpointId = route.params?.checkpointId ?? '';

  const {
    isDarkMode,
    activeThemeId,
    setActiveThemeId,
    Colors: themeColors,
  } = useTheme();

  const {
    totalCoins,
    currentTier,
    nextTier,
    tierProgress,
    currentInTier,
    requiredForTier,
    isThemeUnlocked,
  } = useMilestones();

  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  const checkpoint = useMemo(
    () => MilestoneService.getCheckpointById(checkpointId),
    [checkpointId],
  );

  const bgMain =
    themeColors.Background ||
    (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
  const cardBg =
    themeColors.CardBackground ||
    (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
  const textPrimary =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.DarkBackground);
  const textSecondary =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.MilestoneSlate : Colors.Gray500);
  const cardBorder =
    themeColors.BorderLight ||
    (isDarkMode ? withAlpha(Colors.PureWhite, 0.12) : Colors.RingBorder);
  const sectionBg = isDarkMode
    ? withAlpha(Colors.PureWhite, 0.04)
    : themeColors.SurfaceAlt || Colors.MilestoneDetailSectionLightBg;

  const handleGoBack = useCallback(() => {
    if (navigation.canGoBack?.()) {
      navigation.goBack();
    }
  }, [navigation]);

  const handleApplyTheme = useCallback(
    (themeId: string, themeName: string) => {
      if (activeThemeId === themeId) {
        Toast.show({
          type: 'info',
          text1: 'Theme Already Active',
          text2: `${themeName} is currently applied.`,
        });
        return;
      }
      Vibration.vibrate(25);
      setActiveThemeId(themeId as any);
      Toast.show({
        type: 'success',
        text1: 'Theme Applied',
        text2: `Switched to ${themeName} palette.`,
      });
    },
    [activeThemeId, setActiveThemeId],
  );

  if (!checkpoint) {
    return (
      <View style={[styles.screen, { backgroundColor: bgMain }]}>
        <SubScreenHeader
          title="Milestone"
          subtitle="Checkpoint Details"
          scrollY={scrollY}
          isScrolled={isScrolled}
          onPressBack={handleGoBack}
          backAccessibilityLabel="Back to milestone roadmap"
        />
        <View
          style={[
            styles.emptyContainer,
            {
              paddingTop:
                insets.top + SUB_SCREEN_HEADER_HEIGHT + ResponsivePixels.size32,
              paddingBottom: Math.max(insets.bottom, ResponsivePixels.size24),
            },
          ]}
        >
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
              },
            ]}
          >
            <View
              style={[
                styles.emptyIconWrap,
                {
                  backgroundColor: isDarkMode
                    ? withAlpha(Colors.PureWhite, 0.08)
                    : Colors.CreamSurfaceAlt,
                },
              ]}
            >
              <Compass
                size={ResponsivePixels.size28}
                color={Colors.AccentYellow}
                strokeWidth={2.2}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: textPrimary }]}>
              Checkpoint Not Found
            </Text>
            <Text style={[styles.emptyDesc, { color: textSecondary }]}>
              This milestone rank could not be found on your progression
              roadmap.
            </Text>
            <CustomButton
              title="Back to Roadmap"
              onPress={handleGoBack}
              style={styles.emptyBackBtn}
            />
          </View>
        </View>
      </View>
    );
  }

  const isStart = checkpoint.level === 0;
  const isLevel7 = checkpoint.level === MILESTONE_TIERS.length;
  const isCurrent = checkpoint.level === currentTier.level;
  const isUnlocked = currentTier.level >= checkpoint.level;
  const isNext = nextTier?.level === checkpoint.level;
  const coinsRemaining = Math.max(0, checkpoint.minCoins - totalCoins);

  const badgeState: MilestoneBadgeState = isStart
    ? 'start'
    : isCurrent
    ? 'current'
    : isUnlocked
    ? 'unlocked'
    : isNext
    ? 'next_goal'
    : 'locked';

  const crownVisualState: Level7CrownVisualState = isUnlocked
    ? 'unlocked'
    : isNext
    ? 'next_goal'
    : 'locked';

  const statusAccessibilityText = isStart
    ? isCurrent
      ? 'Start trailhead, current position'
      : 'Start trailhead, completed'
    : isCurrent
    ? 'Current rank'
    : isUnlocked
    ? 'Unlocked rank'
    : isNext
    ? 'Next goal'
    : 'Locked rank';

  const firstGoalTier = MILESTONE_TIERS[0];
  const firstGoalRemaining = firstGoalTier
    ? Math.max(0, firstGoalTier.minCoins - totalCoins)
    : 0;

  let discBg: string;
  let discBorderBottom: string;
  const badgeAccent = checkpoint.accentColor || Colors.AccentYellow;
  if (isLevel7 && isUnlocked) {
    discBg = badgeAccent;
    discBorderBottom = Colors.Amber800;
  } else if (isCurrent || isUnlocked) {
    discBg = badgeAccent;
    discBorderBottom =
      checkpoint.level === 5
        ? Colors.Amber700
        : withAlpha(badgeAccent, 0.68);
  } else {
    discBg = Colors.RoadNodeLockedZigzagDarkBg;
    discBorderBottom = withAlpha(badgeAccent, isNext ? 0.85 : 0.5);
  }

  const renderArtwork = () => {
    if (isLevel7) {
      return (
        <View
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={styles.crownArtworkWrap}
        >
          <Level7SummitCrown state={crownVisualState} isDarkMode={true}>
            <View style={styles.summitDiscOuterWrap}>
              <View
                style={[
                  styles.summitDiscBody,
                  isUnlocked && styles.summitDiscBorder,
                  {
                    backgroundColor: discBg,
                    borderBottomColor: discBorderBottom,
                  },
                ]}
              >
                <View style={styles.discGlossHighlight} />
                <Crown
                  size={ResponsivePixels.size24}
                  color={isUnlocked ? Colors.PureWhite : badgeAccent}
                  strokeWidth={2.4}
                />
              </View>
            </View>
          </Level7SummitCrown>
        </View>
      );
    }

    return (
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={styles.medallionWrap}
      >
        {isCurrent && (
          <View
            style={[
              styles.currentAuraRing,
              {
                borderColor: withAlpha(badgeAccent, 0.65),
                backgroundColor: withAlpha(badgeAccent, 0.16),
              },
            ]}
          />
        )}
        <View
          style={[
            styles.disc3D,
            {
              backgroundColor: discBg,
              borderBottomColor: discBorderBottom,
              borderTopColor:
                isUnlocked || isCurrent
                  ? withAlpha(Colors.PureWhite, 0.85)
                  : withAlpha(badgeAccent, 0.55),
            },
          ]}
        >
          <View style={styles.discGlossHighlight} />
          <MilestoneEmblem
            level={checkpoint.level}
            size={ResponsivePixels.size26}
            color={isUnlocked || isCurrent ? Colors.PureWhite : badgeAccent}
            strokeWidth={2.4}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: bgMain }]}>
      <SubScreenHeader
        title={checkpoint.title}
        subtitle={
          isStart
            ? 'Start • 0 Coins'
            : `Level ${checkpoint.level} • ${formatCoins(checkpoint.minCoins)}`
        }
        scrollY={scrollY}
        isScrolled={isScrolled}
        onPressBack={handleGoBack}
        backAccessibilityLabel="Back to milestone roadmap"
      />

      <Animated.ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop:
              insets.top + SUB_SCREEN_HEADER_HEIGHT + ResponsivePixels.size12,
            paddingBottom:
              Math.max(insets.bottom, ResponsivePixels.size24) +
              ResponsivePixels.size24,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Rank Hero Card (canonical Regius hero-card language) */}
        <View style={styles.heroShadowWrapper}>
          <View style={styles.heroCard}>
            <HeaderPatternSvg width={screenWidth} insetsTop={insets.top} />

            <View style={styles.heroArtworkCenter}>{renderArtwork()}</View>

            <View style={styles.heroBadgeRow}>
              {!isStart && (
                <Badge
                  label={`Level ${checkpoint.level}`}
                  variant={checkpoint.badgeVariant}
                  size="sm"
                />
              )}
              <View
                accessible
                accessibilityLabel={`Status: ${statusAccessibilityText}`}
              >
                <ThreeDStatusBadge
                  state={badgeState}
                  requiredCoins={checkpoint.minCoins}
                />
              </View>
              {isStart && isCurrent && (
                <Badge label="Current" variant="yellow" size="sm" />
              )}
            </View>

            <Text style={styles.heroTitle}>
              {checkpoint.title}
            </Text>
            <Text style={styles.heroSubtitle}>
              {checkpoint.subtitle}
            </Text>
            {(isStart ? checkpoint.encouragement : isUnlocked && checkpoint.promotionMessage) ? (
              <Text style={styles.heroPromoNote}>
                {isStart ? checkpoint.encouragement : checkpoint.promotionMessage}
              </Text>
            ) : null}
          </View>
        </View>

        {/* XP Threshold & Progress Section */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: cardBg,
              borderColor: cardBorder,
              borderBottomColor: isDarkMode
                ? Colors.DarkSurfaceDeep
                : Colors.WarmStoneBorder,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <RegiusCoinIcon size={ResponsivePixels.size18} />
            <Text style={[styles.sectionTitle, { color: textPrimary }]}>
              Regius Coins & Progress
            </Text>
          </View>

          <View style={[styles.xpSummaryBox, { backgroundColor: sectionBg, borderColor: cardBorder }]}>
            <View style={styles.xpSummaryCol}>
              <Text style={[styles.xpSummaryLabel, { color: textSecondary }]}>
                {isStart ? 'Starting Point' : 'Unlock Threshold'}
              </Text>
              <Text style={[styles.xpSummaryValue, { color: textPrimary }]}>
                {formatCoins(checkpoint.minCoins)}
              </Text>
            </View>

            <View style={[styles.xpSummaryDivider, { backgroundColor: cardBorder }]} />

            <View style={styles.xpSummaryCol}>
              <Text style={[styles.xpSummaryLabel, { color: textSecondary }]}>
                {isStart
                  ? isCurrent
                    ? 'Next Goal'
                    : 'Status'
                  : isUnlocked
                  ? 'Status'
                  : 'Remaining Coins'}
              </Text>
              <Text
                style={[
                  styles.xpSummaryValue,
                  {
                    color: isUnlocked
                      ? Colors.ToastSuccessAccent
                      : checkpoint.accentColor || Colors.AccentYellow,
                  },
                ]}
              >
                {isStart
                  ? isCurrent && firstGoalTier
                    ? `${formatCoins(firstGoalRemaining)} left`
                    : 'Completed'
                  : isUnlocked
                  ? 'Earned'
                  : `${formatCoins(coinsRemaining)} left`}
              </Text>
            </View>
          </View>

          {/* Progress Bar aligned with roadmap calculation */}
          {isStart && isCurrent && firstGoalTier ? (
            <View style={styles.progressSection}>
              <View style={styles.progressLabelRow}>
                <Text style={[styles.progressLabelLeft, { color: textSecondary }]}>
                  Next rank: {firstGoalTier.title} (Level {firstGoalTier.level})
                </Text>
                <Text
                  style={[
                    styles.progressLabelRight,
                    { color: checkpoint.accentColor || Colors.AccentYellow },
                  ]}
                >
                  {currentInTier.toLocaleString()} /{' '}
                  {formatCoins(requiredForTier)} ·{' '}
                  {formatCoins(firstGoalRemaining)} left
                </Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.round(tierProgress * 100)}%`,
                      backgroundColor:
                        checkpoint.accentColor || Colors.AccentYellow,
                    },
                  ]}
                />
              </View>
            </View>
          ) : isCurrent && nextTier ? (
            <View style={styles.progressSection}>
              <View style={styles.progressLabelRow}>
                <Text style={[styles.progressLabelLeft, { color: textSecondary }]}>
                  Next rank: {nextTier.title} (Level {nextTier.level})
                </Text>
                <Text
                  style={[
                    styles.progressLabelRight,
                    { color: checkpoint.accentColor || Colors.AccentYellow },
                  ]}
                >
                  {currentInTier.toLocaleString()} /{' '}
                  {formatCoins(requiredForTier)} ·{' '}
                  {formatCoins(Math.max(0, nextTier.minCoins - totalCoins))} left
                </Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.round(tierProgress * 100)}%`,
                      backgroundColor:
                        checkpoint.accentColor || Colors.AccentYellow,
                    },
                  ]}
                />
              </View>
            </View>
          ) : isNext && !isUnlocked ? (
            <View style={styles.progressSection}>
              <View style={styles.progressLabelRow}>
                <Text style={[styles.progressLabelLeft, { color: textSecondary }]}>
                  Progress toward Level {checkpoint.level}
                </Text>
                <Text
                  style={[
                    styles.progressLabelRight,
                    { color: checkpoint.accentColor || Colors.AccentYellow },
                  ]}
                >
                  {currentInTier.toLocaleString()} /{' '}
                  {formatCoins(requiredForTier)} ·{' '}
                  {formatCoins(coinsRemaining)} left
                </Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.round(tierProgress * 100)}%`,
                      backgroundColor:
                        checkpoint.accentColor || Colors.AccentYellow,
                    },
                  ]}
                />
              </View>
            </View>
          ) : isCurrent && !nextTier ? (
            <View style={styles.completionNoteRow}>
              <Sparkles
                size={ResponsivePixels.size15}
                color={Colors.AccentYellow}
                strokeWidth={2.2}
              />
              <Text style={[styles.completionNoteText, { color: textPrimary }]}>
                Roadmap Complete • All {MILESTONE_TIERS.length} Levels Achieved (
                {formatCoins(totalCoins)} earned)
              </Text>
            </View>
          ) : isUnlocked ? (
            <View style={styles.completionNoteRow}>
              <CheckCircle2
                size={ResponsivePixels.size15}
                color={Colors.ToastSuccessAccent}
                strokeWidth={2.2}
              />
              <Text style={[styles.completionNoteText, { color: textSecondary }]}>
                {isStart
                  ? `Trailhead passed • ${formatCoins(totalCoins)} earned`
                  : `Unlocked at ${formatCoins(checkpoint.minCoins)} • ${formatCoins(totalCoins)} earned`}
              </Text>
            </View>
          ) : (
            <Text style={[styles.lockedHintText, { color: textSecondary }]}>
              Locked • Earn {formatCoins(coinsRemaining)} more to reach Level{' '}
              {checkpoint.level}.
            </Text>
          )}
        </View>

        {/* Themes Section (hidden when empty) */}
        {checkpoint.unlockedThemes.length > 0 && (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                borderBottomColor: isDarkMode
                  ? Colors.DarkSurfaceDeep
                  : Colors.WarmStoneBorder,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Palette
                size={ResponsivePixels.size16}
                color={checkpoint.accentColor || Colors.AccentYellow}
                strokeWidth={2.2}
              />
              <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                {isStart ? 'Default Themes Included' : 'Luxury Bespoke Themes'}
              </Text>
            </View>

            <View style={styles.themeChipsContainer}>
              {checkpoint.unlockedThemes.map(t => {
                const themeAvailable = isThemeUnlocked(t.id);
                const isThemeActive = activeThemeId === t.id;
                return (
                  <TouchableOpacity
                    key={t.id}
                    style={[
                      styles.themeChip,
                      {
                        backgroundColor: sectionBg,
                        borderColor: isThemeActive
                          ? checkpoint.accentColor || Colors.AccentYellow
                          : cardBorder,
                      },
                      isThemeActive && styles.themeChipActive,
                    ]}
                    onPress={() => {
                      if (!themeAvailable) {
                        Vibration.vibrate(20);
                        Toast.show({
                          type: 'info',
                          text1: `${t.name} Theme Locked`,
                          text2: `Earn ${formatCoins(coinsRemaining)} more to reach Level ${checkpoint.level} (${checkpoint.title})`,
                        });
                        return;
                      }
                      handleApplyTheme(t.id, t.name);
                    }}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel={
                      themeAvailable
                        ? isThemeActive
                          ? `${t.name} theme, active`
                          : `Apply ${t.name} theme`
                        : `${t.name} theme, locked, requires ${formatCoins(checkpoint.minCoins)}`
                    }
                  >
                    <View
                      style={[
                        styles.themeColorDot,
                        { backgroundColor: t.hex },
                      ]}
                    />
                    <View style={styles.themeNameCol}>
                      <Text
                        style={[
                          styles.themeName,
                          { color: textPrimary },
                          isThemeActive && { fontFamily: Fonts.poppins.bold },
                        ]}
                      >
                        {t.name}
                      </Text>
                      <Text style={[styles.themeDesc, { color: textSecondary }]}>
                        {t.desc}
                      </Text>
                    </View>

                    {themeAvailable ? (
                      isThemeActive ? (
                        <View style={styles.activePill}>
                          <CheckCircle2
                            size={ResponsivePixels.size13}
                            color={
                              checkpoint.accentColor || Colors.ToastSuccessAccent
                            }
                            strokeWidth={2.5}
                          />
                          <Text
                            style={[
                              styles.activePillText,
                              {
                                color:
                                  checkpoint.accentColor ||
                                  Colors.ToastSuccessAccent,
                              },
                            ]}
                          >
                            Active
                          </Text>
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.applyBtnPill,
                            {
                              backgroundColor: isDarkMode
                                ? withAlpha(Colors.PureWhite, 0.1)
                                : Colors.CreamBorderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.applyBtnText,
                              {
                                color: isDarkMode
                                  ? Colors.AccentYellow
                                  : Colors.BadgeYellowText,
                              },
                            ]}
                          >
                            Apply
                          </Text>
                        </View>
                      )
                    ) : (
                      <Lock
                        size={ResponsivePixels.size14}
                        color={textSecondary}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Privileges Section (hidden when empty) */}
        {checkpoint.unlockedFeatures.length > 0 && (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                borderBottomColor: isDarkMode
                  ? Colors.DarkSurfaceDeep
                  : Colors.WarmStoneBorder,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Sparkles
                size={ResponsivePixels.size16}
                color={checkpoint.accentColor || Colors.AccentYellow}
                strokeWidth={2.2}
              />
              <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                Earned Rank Privileges
              </Text>
            </View>

            {checkpoint.unlockedFeatures.map(f => (
              <View key={f.id} style={styles.featureItemRow}>
                <View
                  style={[
                    styles.featureBullet,
                    {
                      backgroundColor: isUnlocked
                        ? checkpoint.accentColor || Colors.ToastSuccessAccent
                        : textSecondary,
                    },
                  ]}
                />
                <View style={styles.featureInfo}>
                  <Text style={[styles.featureName, { color: textPrimary }]}>
                    {f.name}
                  </Text>
                  <Text style={[styles.featureDesc, { color: textSecondary }]}>
                    {f.desc}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
};

export default MilestoneDetailsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: ResponsivePixels.size16,
    gap: ResponsivePixels.size14,
  },
  heroShadowWrapper: {
    borderRadius: ResponsivePixels.size24,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  heroCard: {
    borderRadius: ResponsivePixels.size24,
    borderWidth: 4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
    backgroundColor: Colors.NeroBlack,
    paddingHorizontal: ResponsivePixels.size20,
    paddingTop: ResponsivePixels.size24,
    paddingBottom: ResponsivePixels.size22,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  heroArtworkCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ResponsivePixels.size14,
  },
  crownArtworkWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  summitDiscOuterWrap: {
    width: ResponsivePixels.size58,
    height: ResponsivePixels.size58,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentAuraRing: {
    position: 'absolute',
    width: ResponsivePixels.size82,
    height: ResponsivePixels.size82,
    borderRadius: ResponsivePixels.size41,
    borderWidth: 2,
    borderColor: withAlpha(Colors.AccentYellow, 0.55),
    backgroundColor: withAlpha(Colors.AccentYellow, 0.14),
  },
  disc3D: {
    width: ResponsivePixels.size66,
    height: ResponsivePixels.size66,
    borderRadius: ResponsivePixels.size33,
    borderWidth: 2,
    borderTopColor: withAlpha(Colors.PureWhite, 0.8),
    borderLeftColor: withAlpha(Colors.PureWhite, 0.4),
    borderRightColor: withAlpha(Colors.PureWhite, 0.2),
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  summitDiscBody: {
    width: ResponsivePixels.size58,
    height: ResponsivePixels.size58,
    borderRadius: ResponsivePixels.size29,
    borderWidth: 2,
    borderTopColor: withAlpha(Colors.PureWhite, 0.85),
    borderLeftColor: withAlpha(Colors.PureWhite, 0.45),
    borderRightColor: withAlpha(Colors.PureWhite, 0.25),
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  summitDiscBorder: {
    borderColor: Colors.ObsidianGold,
    borderTopColor: Colors.GoldSparkleTint,
  },
  luminaryDiscBorder: {
    borderColor: Colors.SoftVioletAccent,
    borderTopColor: Colors.GoldSparkleTint,
  },
  discGlossHighlight: {
    position: 'absolute',
    top: 0,
    left: ResponsivePixels.size6,
    right: ResponsivePixels.size6,
    height: ResponsivePixels.size12,
    borderRadius: ResponsivePixels.size10,
    backgroundColor: withAlpha(Colors.PureWhite, 0.35),
  },
  discLevelText: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size24,
    color: Colors.PureWhite,
  },
  discCenterCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  discCurrentLevelText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size9,
    color: Colors.PureWhite,
    marginTop: ResponsivePixels.size1,
  },
  discLockedText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size9,
    color: Colors.Slate300,
    marginTop: ResponsivePixels.size1,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size10,
  },
  heroTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size22,
    color: Colors.PureWhite,
    textAlign: 'center',
    marginBottom: ResponsivePixels.size6,
  },
  heroSubtitle: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size19,
    color: withAlpha(Colors.PureWhite, 0.78),
    textAlign: 'center',
  },
  heroPromoNote: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size17,
    color: Colors.AccentYellow,
    textAlign: 'center',
    marginTop: ResponsivePixels.size6,
  },
  sectionCard: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: ResponsivePixels.size16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size12,
  },
  sectionTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
    flexShrink: 1,
  },
  xpSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1,
    paddingVertical: ResponsivePixels.size12,
    paddingHorizontal: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size12,
  },
  xpSummaryCol: {
    flex: 1,
  },
  xpSummaryDivider: {
    width: 1,
    height: ResponsivePixels.size32,
    marginHorizontal: ResponsivePixels.size12,
  },
  xpSummaryLabel: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    marginBottom: ResponsivePixels.size2,
  },
  xpSummaryValue: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
  },
  progressSection: {
    gap: ResponsivePixels.size6,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size6,
  },
  progressLabelLeft: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
    flexShrink: 1,
  },
  progressLabelRight: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size11,
  },
  progressBarTrack: {
    height: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size4,
    backgroundColor: withAlpha(Colors.PureBlack, 0.08),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size4,
  },
  completionNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  completionNoteText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    flex: 1,
  },
  lockedHintText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size18,
  },
  themeChipsContainer: {
    gap: ResponsivePixels.size10,
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size10,
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1.2,
    borderBottomWidth: 2.2,
    gap: ResponsivePixels.size10,
  },
  themeChipActive: {
    borderWidth: 1.8,
  },
  themeColorDot: {
    width: ResponsivePixels.size18,
    height: ResponsivePixels.size18,
    borderRadius: ResponsivePixels.size9,
    borderWidth: 1,
    borderColor: withAlpha(Colors.PureBlack, 0.12),
  },
  themeNameCol: {
    flex: 1,
  },
  themeName: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size13,
  },
  themeDesc: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size16,
    marginTop: ResponsivePixels.size2,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
    paddingHorizontal: ResponsivePixels.size8,
    paddingVertical: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size8,
  },
  activePillText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size11,
  },
  applyBtnPill: {
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size4,
    borderRadius: ResponsivePixels.size8,
  },
  applyBtnText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size11,
  },
  featureItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size10,
  },
  featureBullet: {
    width: ResponsivePixels.size6,
    height: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size3,
    marginTop: ResponsivePixels.size7,
  },
  featureInfo: {
    flex: 1,
  },
  featureName: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size13,
  },
  featureDesc: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size17,
    marginTop: ResponsivePixels.size2,
  },
  emptyContainer: {
    flex: 1,
    paddingHorizontal: ResponsivePixels.size20,
    justifyContent: 'center',
  },
  emptyCard: {
    borderRadius: ResponsivePixels.size24,
    borderWidth: 1,
    padding: ResponsivePixels.size24,
    alignItems: 'center',
  },
  emptyIconWrap: {
    width: ResponsivePixels.size56,
    height: ResponsivePixels.size56,
    borderRadius: ResponsivePixels.size28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ResponsivePixels.size14,
  },
  emptyTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size18,
    marginBottom: ResponsivePixels.size6,
    textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size19,
    textAlign: 'center',
    marginBottom: ResponsivePixels.size18,
  },
  emptyBackBtn: {
    minWidth: ResponsivePixels.size180,
  },
});
