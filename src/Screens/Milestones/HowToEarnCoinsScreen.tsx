import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  CheckSquare,
  Bell,
  Activity,
  Flame,
  Award,
  Palette,
  Crown,
  Sparkles,
  ArrowLeft,
} from 'lucide-react-native';

import { Fonts } from '../../Theme/fonts';
import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { RegiusCoinIcon } from '../../Common/RegiusCoinIcon';
import { Badge } from '../../Common/Badge';
import {
  SubScreenHeader,
  SUB_SCREEN_HEADER_HEIGHT,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useTheme } from '../../Theme/ThemeContext';
import { useMilestones } from '../../Context/MilestoneContext';
import { HeaderPatternSvg } from '../Dashboard/Components/HeaderPatternSvg';
import {
  COIN_RULES,
  MAX_HABIT_STREAK_BONUS_COINS,
  MILESTONE_START,
  MILESTONE_TIERS,
  formatCoins,
} from '../../Services/Milestone/MilestoneService';

interface EarningActivityConfig {
  key: string;
  title: string;
  description: string;
  condition: string;
  amount: string;
  unit: string;
  iconColor: string;
  Icon: React.ComponentType<{
    size?: number;
    color?: string;
    strokeWidth?: number;
  }>;
}

export const HowToEarnCoinsScreen: React.FC = () => {
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const { totalCoins, currentTier } = useMilestones();
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  const safeTotalCoins = Number.isFinite(totalCoins)
    ? Math.max(0, Math.round(totalCoins))
    : 0;
  const formattedCoinBalance = safeTotalCoins.toLocaleString();
  const coinBalanceAccessibilityLabel = `${formattedCoinBalance} ${
    safeTotalCoins === 1 ? 'Regius Coin' : 'Regius Coins'
  }`;
  const shouldReflow = screenWidth < 350 || fontScale >= 1.35;

  const handleGoBack = useCallback(() => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  }, [navigation]);

  const handleExploreJourney = useCallback(() => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.('MilestoneRoadmapScreen');
    }
  }, [navigation]);

  const earningActivities = useMemo<EarningActivityConfig[]>(
    () => [
      {
        key: 'task',
        title: 'Complete a Task',
        description: 'For every task you finish.',
        condition: 'Awarded once when a task is completed.',
        amount: `+${COIN_RULES.TASK_COMPLETION}`,
        unit: 'Coins',
        iconColor: Colors.AccentYellow,
        Icon: CheckSquare,
      },
      {
        key: 'reminder',
        title: 'Complete a Reminder',
        description: 'For every reminder you complete.',
        condition: 'Awarded once when a reminder is marked done.',
        amount: `+${COIN_RULES.REMINDER_COMPLETION}`,
        unit: 'Coins',
        iconColor: Colors.AccentGreen,
        Icon: Bell,
      },
      {
        key: 'habit',
        title: 'Complete a Habit',
        description: 'For each daily habit check-in.',
        condition: 'Awarded once per daily habit check-in.',
        amount: `+${COIN_RULES.HABIT_CHECKIN}`,
        unit: 'Coins',
        iconColor: Colors.LavenderPurple,
        Icon: Activity,
      },
      {
        key: 'streak',
        title: 'Streak Bonus',
        description: `Per streak day, up to ${MAX_HABIT_STREAK_BONUS_COINS} coins.`,
        condition: 'Added automatically to completed habit check-ins.',
        amount: `+${COIN_RULES.HABIT_STREAK_BONUS_PER_DAY}`,
        unit: 'Coins / day',
        iconColor: Colors.HabitBurnishedAmber,
        Icon: Flame,
      },
    ],
    [],
  );

  const summitTier = MILESTONE_TIERS[MILESTONE_TIERS.length - 1];
  const streakCapDays = Math.floor(
    MAX_HABIT_STREAK_BONUS_COINS / COIN_RULES.HABIT_STREAK_BONUS_PER_DAY,
  );
  const exampleStreakDays = 5;
  const exampleStreakBonus =
    exampleStreakDays * COIN_RULES.HABIT_STREAK_BONUS_PER_DAY;
  const exampleHabitTotal = COIN_RULES.HABIT_CHECKIN + exampleStreakBonus;

  const unlockBenefits = useMemo(
    () => [
      {
        key: 'progression',
        Icon: Sparkles,
        color: Colors.AccentYellow,
        title: 'Milestone Progression',
        desc: `Advance from ${MILESTONE_START.title} through all ${MILESTONE_TIERS.length} prestige levels.`,
      },
      {
        key: 'badges',
        Icon: Award,
        color: Colors.LavenderPurple,
        title: 'Personal Achievement Badges',
        desc: 'Earn signature 3D medallions and rank titles at every milestone.',
      },
      {
        key: 'themes',
        Icon: Palette,
        color: Colors.AccentGreen,
        title: 'Unlockable Themes',
        desc: 'Unlock Cyprus Sand, Emerald Velvet, Celestial Azure, and Obsidian Sovereign.',
      },
      {
        key: 'legend',
        Icon: Crown,
        color: Colors.HabitBurnishedAmber,
        title: `${summitTier.title} & Rank Privileges`,
        desc: `Unlock the Champion Crest Insignia and reach ${summitTier.title} at ${formatCoins(
          summitTier.minCoins,
        )}.`,
      },
    ],
    [summitTier],
  );

  const sheetBg =
    themeColors.Background ||
    (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
  const cardBg =
    themeColors.CardBackground ||
    (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
  const cardBorder =
    themeColors.BorderLight ||
    (isDarkMode ? withAlpha(Colors.PureWhite, 0.12) : Colors.RingBorder);
  const cardBottomBorder = isDarkMode
    ? Colors.DarkSurfaceDeep
    : Colors.WarmStoneBorder;
  const textPrimary =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.DarkBackground);
  const textSecondary =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.MilestoneSlate : Colors.Gray500);
  const cardShadowColor = isDarkMode
    ? Colors.PureBlack
    : withAlpha(Colors.LavenderPurple, 0.1);

  return (
    <View style={[styles.screenContainer, { backgroundColor: sheetBg }]}>
      <SubScreenHeader
        title="How to Earn Regius Coins"
        subtitle="Small actions. Meaningful rewards."
        scrollY={scrollY}
        isScrolled={isScrolled}
        onPressBack={handleGoBack}
        backAccessibilityLabel="Back to milestones roadmap"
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
              ResponsivePixels.size20,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Hero Card */}
        <View style={styles.heroOuterWrapper}>
          <View style={styles.cardShadowWrapper}>
            <View style={styles.card}>
              <HeaderPatternSvg width={screenWidth} insetsTop={insets.top} />
              <View style={styles.heroContent}>
                <View
                  style={[
                    styles.heroTopRow,
                    shouldReflow && styles.heroTopRowReflowed,
                  ]}
                >
                  <View
                    style={[
                      styles.heroLeft,
                      shouldReflow && styles.heroLeftReflowed,
                    ]}
                  >
                    <View style={styles.heroBadgeRow}>
                      <Badge
                        label={
                          currentTier.level === 0
                            ? 'START'
                            : `Level ${currentTier.level}`
                        }
                        variant={currentTier.badgeVariant}
                        size="sm"
                      />
                      <Text style={styles.heroRankLabel}>
                        {currentTier.title}
                      </Text>
                    </View>
                    <Text style={styles.heroHeadline}>Every effort counts.</Text>
                    <Text style={styles.heroSubtitle}>
                      Turn your everyday actions into meaningful progress.
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.heroBalanceColumn,
                      shouldReflow && styles.heroBalanceColumnReflowed,
                    ]}
                    accessible
                    accessibilityLabel={coinBalanceAccessibilityLabel}
                  >
                    <RegiusCoinIcon
                      size={ResponsivePixels.size62}
                      variant="detailed"
                      decorative
                    />
                    <Text
                      style={styles.heroBalanceAmount}
                      importantForAccessibility="no"
                      accessibilityElementsHidden
                    >
                      {formattedCoinBalance}
                    </Text>
                    <Text
                      style={styles.heroBalanceUnit}
                      importantForAccessibility="no"
                      accessibilityElementsHidden
                    >
                      {safeTotalCoins === 1 ? 'Regius Coin' : 'Regius Coins'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Earning Activities Section */}
        <View style={styles.sectionHeaderWrap}>
          <Text style={[styles.sectionKicker, { color: textSecondary }]}>
            EARNING ACTIVITIES
          </Text>
          <Text style={[styles.sectionSubcaption, { color: textSecondary }]}>
            Rewards are calculated automatically as you stay consistent
          </Text>
        </View>

        <View style={styles.activityList}>
          {earningActivities.map(item => {
            const RowIcon = item.Icon;
            return (
              <View
                key={item.key}
                style={[
                  styles.activityCard,
                  {
                    backgroundColor: cardBg,
                    borderColor: cardBorder,
                    borderBottomColor: cardBottomBorder,
                    shadowColor: cardShadowColor,
                  },
                ]}
              >
                {/* Decorative top-right activity watermark */}
                <View
                  pointerEvents="none"
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  accessibilityElementsHidden
                  style={styles.activityWatermarkClip}
                >
                  <View style={styles.activityWatermarkPos}>
                    <RowIcon
                      size={ResponsivePixels.size52}
                      color={withAlpha(
                        item.iconColor,
                        isDarkMode ? 0.14 : 0.1,
                      )}
                      strokeWidth={1.35}
                    />
                  </View>
                </View>

                <View
                  style={[
                    styles.activityCardContent,
                    shouldReflow && styles.activityCardContentCompact,
                  ]}
                >
                  <View
                    style={[
                      styles.activityIconWrap,
                      { backgroundColor: withAlpha(item.iconColor, 0.14) },
                    ]}
                  >
                    <RowIcon
                      size={ResponsivePixels.size18}
                      color={item.iconColor}
                      strokeWidth={2.4}
                    />
                  </View>

                  <View style={styles.activityTextCol}>
                    <Text style={[styles.activityTitle, { color: textPrimary }]}>
                      {item.title}
                    </Text>
                    <Text
                      style={[styles.activityDesc, { color: textSecondary }]}
                    >
                      {item.description}
                    </Text>
                    <Text
                      style={[
                        styles.activityCondition,
                        {
                          color: isDarkMode
                            ? withAlpha(Colors.PureWhite, 0.56)
                            : Colors.Gray500,
                        },
                      ]}
                    >
                      {item.condition}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.activityRewardCol,
                      shouldReflow && styles.activityRewardColCompact,
                    ]}
                  >
                    <Text style={styles.rewardAmount}>{item.amount}</Text>
                    <Text style={styles.rewardUnit}>{item.unit}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Streak Bonus Explanation */}
        <View style={styles.sectionHeaderWrap}>
          <Text style={[styles.sectionKicker, { color: textSecondary }]}>
            STREAK BONUS EXPLAINED
          </Text>
        </View>

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: cardBg,
              borderColor: cardBorder,
              borderBottomColor: cardBottomBorder,
              shadowColor: cardShadowColor,
            },
          ]}
        >
          <View style={styles.infoCardHeader}>
            <View
              style={[
                styles.smallIconBadge,
                {
                  backgroundColor: withAlpha(Colors.HabitBurnishedAmber, 0.15),
                },
              ]}
            >
              <Flame
                size={ResponsivePixels.size16}
                color={Colors.HabitBurnishedAmber}
                strokeWidth={2.4}
              />
            </View>
            <Text style={[styles.infoCardTitle, { color: textPrimary }]}>
              How Your Habit Streak Adds Up
            </Text>
          </View>

          <Text style={[styles.infoCardBody, { color: textSecondary }]}>
            Each completed daily habit earns{' '}
            <Text style={[styles.boldInline, { color: textPrimary }]}>
              +{COIN_RULES.HABIT_CHECKIN} Coins
            </Text>{' '}
            plus{' '}
            <Text style={[styles.boldInline, { color: textPrimary }]}>
              +{COIN_RULES.HABIT_STREAK_BONUS_PER_DAY} Coins per streak day
            </Text>
            , up to a maximum bonus of{' '}
            <Text style={[styles.boldInline, { color: textPrimary }]}>
              +{MAX_HABIT_STREAK_BONUS_COINS} Coins
            </Text>{' '}
            per habit (reached at a {streakCapDays}-day streak). The bonus is
            awarded automatically when you check in a habit for the day.
          </Text>

          <View
            style={[
              styles.exampleBox,
              {
                backgroundColor: isDarkMode
                  ? withAlpha(Colors.HabitBurnishedAmber, 0.1)
                  : withAlpha(Colors.AccentYellow, 0.12),
                borderColor: withAlpha(Colors.HabitBurnishedAmber, 0.28),
              },
            ]}
          >
            <Text style={[styles.exampleLabel, { color: textPrimary }]}>
              Example: {exampleStreakDays}-day habit streak
            </Text>
            <Text style={[styles.exampleMath, { color: textSecondary }]}>
              +{COIN_RULES.HABIT_CHECKIN} base + {exampleStreakDays} ×{' '}
              {COIN_RULES.HABIT_STREAK_BONUS_PER_DAY} streak bonus ={' '}
              <Text style={styles.exampleHighlight}>
                +{exampleHabitTotal} Coins
              </Text>
            </Text>
          </View>
        </View>

        {/* What Your Coins Unlock */}
        <View style={styles.sectionHeaderWrap}>
          <Text style={[styles.sectionKicker, { color: textSecondary }]}>
            WHAT YOUR COINS UNLOCK
          </Text>
        </View>

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: cardBg,
              borderColor: cardBorder,
              borderBottomColor: cardBottomBorder,
              shadowColor: cardShadowColor,
            },
          ]}
        >
          <View style={styles.benefitsList}>
            {unlockBenefits.map((benefit, idx) => {
              const BenefitIcon = benefit.Icon;
              return (
                <React.Fragment key={benefit.key}>
                  {idx > 0 && (
                    <View
                      style={[
                        styles.benefitDivider,
                        { backgroundColor: cardBorder },
                      ]}
                    />
                  )}
                  <View style={styles.benefitRow}>
                    <View
                      style={[
                        styles.smallIconBadge,
                        { backgroundColor: withAlpha(benefit.color, 0.14) },
                      ]}
                    >
                      <BenefitIcon
                        size={ResponsivePixels.size15}
                        color={benefit.color}
                        strokeWidth={2.4}
                      />
                    </View>
                    <View style={styles.benefitTextCol}>
                      <Text
                        style={[styles.benefitTitle, { color: textPrimary }]}
                      >
                        {benefit.title}
                      </Text>
                      <Text
                        style={[styles.benefitDesc, { color: textSecondary }]}
                      >
                        {benefit.desc}
                      </Text>
                    </View>
                  </View>
                </React.Fragment>
              );
            })}
          </View>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={handleExploreJourney}
            accessibilityRole="button"
            accessibilityLabel="Explore Your Journey, return to milestone roadmap"
            style={[
              styles.exploreCtaButton,
              {
                backgroundColor: isDarkMode
                  ? Colors.DarkElevatedNero
                  : Colors.NeroBlack,
                borderColor: withAlpha(Colors.AccentYellow, 0.48),
              },
            ]}
          >
            <ArrowLeft
              size={ResponsivePixels.size15}
              color={Colors.AccentYellow}
              strokeWidth={2.4}
            />
            <Text style={styles.exploreCtaText}>Explore Your Journey</Text>
          </TouchableOpacity>
        </View>

        {/* Closing supportive message */}
        <View style={styles.closingWrap}>
          <Text style={[styles.closingText, { color: textSecondary }]}>
            Every small step brings you closer.
          </Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

export default HowToEarnCoinsScreen;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: ResponsivePixels.size16,
  },
  heroOuterWrapper: {
    paddingHorizontal: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size20,
  },
  cardShadowWrapper: {
    backgroundColor: Colors.NeroBlack,
    borderRadius: ResponsivePixels.size24,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  card: {
    backgroundColor: Colors.NeroBlack,
    borderRadius: ResponsivePixels.size24,
    borderWidth: 4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
    overflow: 'hidden',
    position: 'relative',
  },
  heroContent: {
    padding: ResponsivePixels.size20,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
  },
  heroTopRowReflowed: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  heroLeft: {
    flex: 1,
    minWidth: 0,
  },
  heroLeftReflowed: {
    flex: 0,
    width: '100%',
  },
  heroBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size8,
  },
  heroRankLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.AccentYellow,
  },
  heroHeadline: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size22,
    lineHeight: ResponsivePixels.size28,
    color: Colors.CreamBackground,
    marginBottom: ResponsivePixels.size4,
  },
  heroSubtitle: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size17,
    color: withAlpha(Colors.PureWhite, 0.74),
  },
  heroBalanceColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  heroBalanceColumnReflowed: {
    alignSelf: 'flex-end',
    marginTop: ResponsivePixels.size8,
  },
  heroBalanceAmount: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size24,
    lineHeight: ResponsivePixels.size28,
    color: Colors.AccentYellow,
    textAlign: 'center',
    marginTop: ResponsivePixels.size4,
    fontVariant: ['tabular-nums'],
  },
  heroBalanceUnit: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10,
    color: withAlpha(Colors.PureWhite, 0.68),
    textAlign: 'center',
  },
  sectionHeaderWrap: {
    marginHorizontal: ResponsivePixels.size16,
    marginBottom: ResponsivePixels.size10,
  },
  sectionKicker: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    letterSpacing: 1.1,
  },
  sectionSubcaption: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    marginTop: ResponsivePixels.size2,
  },
  activityList: {
    marginHorizontal: ResponsivePixels.size16,
    gap: ResponsivePixels.size12,
    marginBottom: ResponsivePixels.size22,
  },
  activityCard: {
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    padding: ResponsivePixels.size14,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  activityWatermarkClip: {
    ...StyleSheet.absoluteFill,
    borderRadius: ResponsivePixels.size16,
    overflow: 'hidden',
    zIndex: 1,
  },
  activityWatermarkPos: {
    position: 'absolute',
    top: -ResponsivePixels.size6,
    right: -ResponsivePixels.size6,
    transform: [{ rotate: '-10deg' }],
  },
  activityCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
    zIndex: 2,
  },
  activityCardContentCompact: {
    flexWrap: 'wrap',
  },
  activityIconWrap: {
    width: ResponsivePixels.size38,
    height: ResponsivePixels.size38,
    borderRadius: ResponsivePixels.size12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  activityTextCol: {
    flex: 1,
    minWidth: 0,
    gap: ResponsivePixels.size2,
  },
  activityTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size18,
  },
  activityDesc: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size16,
  },
  activityCondition: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size10,
    lineHeight: ResponsivePixels.size14,
    marginTop: ResponsivePixels.size1,
  },
  activityRewardCol: {
    minWidth: ResponsivePixels.size62,
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexShrink: 0,
  },
  activityRewardColCompact: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'baseline',
    gap: ResponsivePixels.size4,
    paddingLeft: ResponsivePixels.size50,
  },
  rewardAmount: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
    lineHeight: ResponsivePixels.size20,
    color: Colors.HabitBurnishedAmber,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  rewardUnit: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10,
    lineHeight: ResponsivePixels.size13,
    color: Colors.HabitBurnishedAmber,
    textAlign: 'right',
  },
  infoCard: {
    marginHorizontal: ResponsivePixels.size16,
    marginBottom: ResponsivePixels.size22,
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    padding: ResponsivePixels.size16,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size10,
  },
  smallIconBadge: {
    width: ResponsivePixels.size32,
    height: ResponsivePixels.size32,
    borderRadius: ResponsivePixels.size10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  infoCardTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size14_5,
    flex: 1,
  },
  infoCardBody: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size18,
    marginBottom: ResponsivePixels.size12,
  },
  boldInline: {
    fontFamily: Fonts.poppins.semiBold,
  },
  exampleBox: {
    borderRadius: ResponsivePixels.size12,
    borderWidth: 1,
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size10,
    gap: ResponsivePixels.size2,
  },
  exampleLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
  },
  exampleMath: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size17,
  },
  exampleHighlight: {
    fontFamily: Fonts.poppins.bold,
    color: Colors.HabitBurnishedAmber,
  },
  benefitsList: {
    gap: ResponsivePixels.size10,
    marginBottom: ResponsivePixels.size16,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ResponsivePixels.size12,
  },
  benefitTextCol: {
    flex: 1,
    minWidth: 0,
    gap: ResponsivePixels.size2,
  },
  benefitTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
    lineHeight: ResponsivePixels.size17,
  },
  benefitDesc: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size16,
  },
  benefitDivider: {
    height: 1,
    opacity: 0.5,
  },
  exploreCtaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size28,
    borderWidth: 1.5,
    paddingVertical: ResponsivePixels.size12,
    paddingHorizontal: ResponsivePixels.size16,
  },
  exploreCtaText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    color: Colors.AccentYellow,
  },
  closingWrap: {
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size20,
    paddingTop: ResponsivePixels.size4,
    paddingBottom: ResponsivePixels.size8,
  },
  closingText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12_5,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
