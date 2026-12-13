import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  Sparkles,
  CheckSquare,
  Bell,
  Activity,
} from 'lucide-react-native';

import { Fonts } from '../../Theme/fonts';
import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../Common/Badge';
import { RegiusCoinIcon } from '../../Common/RegiusCoinIcon';
import {
  SubScreenHeader,
  SUB_SCREEN_HEADER_HEIGHT,
} from '../../Common/SubScreenHeader';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useTheme } from '../../Theme/ThemeContext';
import { useMilestones } from '../../Context/MilestoneContext';
import { HeaderPatternSvg } from '../Dashboard/Components/HeaderPatternSvg';
import {
  MILESTONE_TIERS,
  COIN_RULES,
  MilestoneTier,
  formatCoins,
} from '../../Services/Milestone/MilestoneService';
import { DailyQuoteFooter } from '../../Common/DailyQuoteFooter';
import {
  ZigzagGameRoad,
  MilestoneWatermarkDoodleSvg,
  MilestoneEntryCoinOverlay,
} from './Components';

export const MilestoneFullScreenSheet: React.FC = () => {
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const routeKey = route?.key ?? 'default';
  const {
    isDarkMode,
    Colors: themeColors,
  } = useTheme();

  const {
    totalCoins,
    currentTier,
    nextTier,
    tierProgress,
    currentInTier,
    requiredForTier,
    completedTasksCount,
    completedRemindersCount,
    habitsFollowedCount,
    isProgressLoaded,
  } = useMilestones();

  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();
  const isNavigatingRef = useRef(false);

  const safeTotalCoins = Number.isFinite(totalCoins)
    ? Math.max(0, Math.round(totalCoins))
    : 0;
  const formattedCoinBalance = safeTotalCoins.toLocaleString();
  const coinBalanceAccessibilityLabel = `${formattedCoinBalance} ${
    safeTotalCoins === 1 ? 'Regius Coin' : 'Regius Coins'
  }`;
  const shouldReflowHeroHeader = screenWidth < 350 || fontScale >= 1.35;

  const [transitionReady, setTransitionReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [reduceMotionResolved, setReduceMotionResolved] = useState(false);
  const [heroCoinLayoutReady, setHeroCoinLayoutReady] = useState(false);
  const [celebrationPhase, setCelebrationPhase] = useState<
    'pending' | 'active' | 'settled'
  >('pending');
  const [celebrationAmount, setCelebrationAmount] = useState(0);
  const [scrollOffsetY, setScrollOffsetY] = useState(0);

  const heroCoinAnchorRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const hasHandledEntryRef = useRef(false);
  const celebrationPhaseRef = useRef<'pending' | 'active' | 'settled'>(
    'pending',
  );
  const heroCoinOpacity = useRef(new Animated.Value(0)).current;
  const heroCoinPulseScale = useRef(new Animated.Value(1)).current;
  const heroNumeralOpacity = useRef(new Animated.Value(0)).current;
  const heroArrivalAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    hasHandledEntryRef.current = false;
    celebrationPhaseRef.current = 'pending';
    setCelebrationPhase('pending');
    setTransitionReady(false);
    heroCoinOpacity.setValue(0);
    heroNumeralOpacity.setValue(0);

    const unsubTransition = navigation?.addListener?.(
      'transitionEnd',
      (e: any) => {
        if (!e?.data?.closing) {
          setTransitionReady(true);
        }
      },
    );
    const fallbackTimer = setTimeout(() => {
      setTransitionReady(true);
    }, 380);

    return () => {
      if (typeof unsubTransition === 'function') {
        unsubTransition();
      }
      clearTimeout(fallbackTimer);
    };
  }, [navigation, routeKey, heroCoinOpacity, heroNumeralOpacity]);

  useEffect(() => {
    let mounted = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(enabled => {
        if (mounted) {
          setReduceMotion(Boolean(enabled));
          setReduceMotionResolved(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setReduceMotionResolved(true);
        }
      });

    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      enabled => {
        if (mounted) {
          setReduceMotion(Boolean(enabled));
        }
      },
    );

    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    if (hasHandledEntryRef.current) {
      return;
    }
    if (!isProgressLoaded || !reduceMotionResolved) {
      return;
    }
    if (reduceMotion || safeTotalCoins === 0) {
      hasHandledEntryRef.current = true;
      celebrationPhaseRef.current = 'settled';
      setCelebrationPhase('settled');
      heroCoinOpacity.setValue(1);
      heroNumeralOpacity.setValue(1);
      return;
    }
    if (!transitionReady || !heroCoinLayoutReady) {
      return;
    }
    hasHandledEntryRef.current = true;
    setCelebrationAmount(safeTotalCoins);
    celebrationPhaseRef.current = 'active';
    setCelebrationPhase('active');
    heroCoinOpacity.setValue(0);
    heroNumeralOpacity.setValue(0);
  }, [
    isProgressLoaded,
    reduceMotionResolved,
    reduceMotion,
    safeTotalCoins,
    transitionReady,
    heroCoinLayoutReady,
    heroCoinOpacity,
    heroNumeralOpacity,
  ]);

  useEffect(() => {
    const unsubscribeFocus = navigation?.addListener?.('focus', () => {
      isNavigatingRef.current = false;
    });
    const unsubscribeBlur = navigation?.addListener?.('blur', () => {
      hasHandledEntryRef.current = true;
      if (celebrationPhaseRef.current !== 'settled') {
        celebrationPhaseRef.current = 'settled';
        setCelebrationPhase('settled');
        heroCoinOpacity.setValue(1);
        heroNumeralOpacity.setValue(1);
      }
    });
    return () => {
      if (typeof unsubscribeFocus === 'function') {
        unsubscribeFocus();
      }
      if (typeof unsubscribeBlur === 'function') {
        unsubscribeBlur();
      }
      heroArrivalAnimRef.current?.stop();
    };
  }, [navigation, heroCoinOpacity, heroNumeralOpacity]);

  const handleCelebrationSettle = useCallback(() => {
    celebrationPhaseRef.current = 'settled';
    setCelebrationPhase('settled');
    heroCoinOpacity.setValue(1);
    heroNumeralOpacity.setValue(1);
  }, [heroCoinOpacity, heroNumeralOpacity]);

  const handleCelebrationArrive = useCallback(() => {
    celebrationPhaseRef.current = 'settled';
    setCelebrationPhase('settled');
    heroCoinOpacity.setValue(1);
    heroCoinPulseScale.setValue(1);

    const arrivalAnim = Animated.parallel([
      Animated.timing(heroNumeralOpacity, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      ...(reduceMotion
        ? []
        : [
            Animated.sequence([
              Animated.timing(heroCoinPulseScale, {
                toValue: 1.12,
                duration: 110,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
              }),
              Animated.timing(heroCoinPulseScale, {
                toValue: 1,
                duration: 150,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }),
            ]),
          ]),
    ]);
    heroArrivalAnimRef.current = arrivalAnim;
    arrivalAnim.start();
  }, [
    heroCoinOpacity,
    heroCoinPulseScale,
    heroNumeralOpacity,
    reduceMotion,
  ]);

  const onScrollViewScroll = useCallback(
    (e: any) => {
      handleScroll(e);
      if (celebrationPhaseRef.current === 'active') {
        const y = e?.nativeEvent?.contentOffset?.y;
        if (typeof y === 'number' && Number.isFinite(y)) {
          setScrollOffsetY(y);
        }
      }
    },
    [handleScroll],
  );

  const handleGoBack = useCallback(() => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  }, [navigation]);

  const handleSelectCheckpoint = useCallback(
    (tier: MilestoneTier) => {
      if (isNavigatingRef.current) {
        return;
      }
      isNavigatingRef.current = true;
      navigation?.navigate?.('MilestoneDetailsScreen', {
        checkpointId: tier.id,
      });
    },
    [navigation],
  );

  // Dynamic theme tokens
  const sheetBg =
    themeColors.Background ||
    (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
  const cardBg =
    themeColors.CardBackground ||
    (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
  const cardBorder =
    themeColors.BorderLight ||
    (isDarkMode ? withAlpha(Colors.PureWhite, 0.12) : Colors.RingBorder);
  const textPrimary =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.DarkBackground);
  const textSecondary =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.MilestoneSlate : Colors.Gray500);

  return (
    <View
      style={[
        styles.fullScreenContainer,
        {
          backgroundColor: sheetBg,
        },
      ]}
    >
      <SubScreenHeader
        title="Milestones & Unlocks"
        subtitle="Earn bespoke themes & privileges via discipline"
        scrollY={scrollY}
        isScrolled={isScrolled}
        onPressBack={handleGoBack}
        backAccessibilityLabel="Back from milestones roadmap"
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
              ResponsivePixels.size16,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={onScrollViewScroll}
        scrollEventThrottle={16}
      >
          {/* Rank status card */}
          <View style={styles.heroOuterWrapper}>
            <View style={styles.cardShadowWrapper}>
              <View style={styles.card}>
                <HeaderPatternSvg width={screenWidth} insetsTop={insets.top} />

                <View style={styles.heroContent}>
                  <View
                    style={[
                      styles.heroTopRow,
                      shouldReflowHeroHeader && styles.heroTopRowReflowed,
                    ]}
                  >
                    <View
                      style={[
                        styles.heroLeft,
                        shouldReflowHeroHeader && styles.heroLeftReflowed,
                      ]}
                    >
                      <View style={styles.tierBadgeRow}>
                        <Badge
                          label={
                            currentTier.level === 0
                              ? 'START'
                              : `Level ${currentTier.level}`
                          }
                          variant={currentTier.badgeVariant}
                          size="sm"
                        />
                        <Text style={styles.heroTierTitle}>
                          {currentTier.title}
                        </Text>
                      </View>
                      <Text style={styles.heroSubtitle}>
                        {currentTier.subtitle}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.heroBalanceColumn,
                        shouldReflowHeroHeader &&
                          styles.heroBalanceColumnReflowed,
                      ]}
                      accessible={true}
                      accessibilityLabel={coinBalanceAccessibilityLabel}
                    >
                      <Animated.View
                        ref={heroCoinAnchorRef}
                        collapsable={false}
                        onLayout={() => setHeroCoinLayoutReady(true)}
                        style={{
                          opacity: heroCoinOpacity,
                          transform: [{ scale: heroCoinPulseScale }],
                        }}
                      >
                        <RegiusCoinIcon
                          size={ResponsivePixels.size62}
                          variant="detailed"
                          decorative={true}
                        />
                      </Animated.View>
                      <Animated.Text
                        style={[
                          styles.heroBalanceAmount,
                          { opacity: heroNumeralOpacity },
                        ]}
                        importantForAccessibility="no"
                        accessibilityElementsHidden={true}
                      >
                        {formattedCoinBalance}
                      </Animated.Text>
                    </View>
                  </View>

                  {/* Progress bar to next rank */}
                  {nextTier ? (
                    <View style={styles.progressSection}>
                      <View style={styles.progressLabelRow}>
                        <Text
                          style={styles.progressLabelLeft}
                          numberOfLines={1}
                        >
                          {currentTier.level === 0
                            ? `Next rank: ${nextTier.title}`
                            : `Next rank: ${nextTier.title} (Level ${nextTier.level})`}
                        </Text>
                        <Text style={styles.progressLabelRight}>
                          {currentInTier.toLocaleString()} /{' '}
                          {formatCoins(requiredForTier)} ·{' '}
                          {formatCoins(Math.max(0, nextTier.minCoins - totalCoins))}{' '}
                          left
                        </Text>
                      </View>
                      <View style={styles.progressBarTrack}>
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.round(tierProgress * 100)}%`,
                              backgroundColor:
                                currentTier.accentColor || Colors.AccentYellow,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  ) : (
                    <View style={styles.maxTierSection}>
                      <Sparkles
                        size={ResponsivePixels.size16}
                        color={Colors.AccentYellow}
                        strokeWidth={2}
                      />
                      <Text style={styles.maxTierText}>
                        Roadmap Complete • All {MILESTONE_TIERS.length} Levels Achieved
                      </Text>
                    </View>
                  )}

                  {/* Productivity Accomplishments Grid */}
                  <View style={styles.statsSummaryGrid}>
                    <View style={styles.statSummaryItem}>
                      <CheckSquare
                        size={ResponsivePixels.size16}
                        color={Colors.AccentYellow}
                        strokeWidth={2.4}
                      />
                      <Text style={styles.statSummaryVal}>
                        {completedTasksCount}
                      </Text>
                      <Text style={styles.statSummaryLbl}>Tasks Done</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statSummaryItem}>
                      <Bell
                        size={ResponsivePixels.size16}
                        color={Colors.AccentGreen}
                        strokeWidth={2.4}
                      />
                      <Text style={styles.statSummaryVal}>
                        {completedRemindersCount}
                      </Text>
                      <Text style={styles.statSummaryLbl}>Reminders</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statSummaryItem}>
                      <Activity
                        size={ResponsivePixels.size16}
                        color={Colors.LavenderPurple}
                        strokeWidth={2.4}
                      />
                      <Text style={styles.statSummaryVal}>
                        {habitsFollowedCount}
                      </Text>
                      <Text style={styles.statSummaryLbl}>Habits Kept</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* How to Earn Regius Coins Info Box */}
          <View
            style={[
              styles.xpGuideBox,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                borderBottomColor: isDarkMode
                  ? Colors.DarkSurfaceDeep
                  : Colors.WarmStoneBorder,
                shadowColor: isDarkMode
                  ? Colors.PureBlack
                  : withAlpha(Colors.LavenderPurple, 0.1),
              },
            ]}
          >
            <View style={styles.xpGuideHeader}>
              <RegiusCoinIcon size={ResponsivePixels.size16} />
              <Text style={[styles.xpGuideTitle, { color: textPrimary }]}>
                How to Earn Regius Coins
              </Text>
            </View>
            <View style={styles.xpGuideRow}>
              <Text style={[styles.xpGuideItem, { color: textSecondary }]}>
                • Task Completed:{' '}
                <Text style={[styles.xpHighlight, { color: textPrimary }]}>
                  +{formatCoins(COIN_RULES.TASK_COMPLETION)}
                </Text>
              </Text>
              <Text style={[styles.xpGuideItem, { color: textSecondary }]}>
                • Reminder Done:{' '}
                <Text style={[styles.xpHighlight, { color: textPrimary }]}>
                  +{formatCoins(COIN_RULES.REMINDER_COMPLETION)}
                </Text>
              </Text>
            </View>
            <View style={styles.xpGuideRow}>
              <Text style={[styles.xpGuideItem, { color: textSecondary }]}>
                • Habit Kept:{' '}
                <Text style={[styles.xpHighlight, { color: textPrimary }]}>
                  +{formatCoins(COIN_RULES.HABIT_CHECKIN)}
                </Text>
              </Text>
              <Text style={[styles.xpGuideItem, { color: textSecondary }]}>
                • Streak Bonus:{' '}
                <Text style={[styles.xpHighlight, { color: textPrimary }]}>
                  +{formatCoins(COIN_RULES.HABIT_STREAK_BONUS_PER_DAY)} / Day
                </Text>
              </Text>
            </View>
          </View>

          {/* Prestige roadmap */}
          <View style={styles.roadmapHeaderRow}>
            <View style={styles.roadmapHeaderTextCol}>
              <Text style={[styles.roadmapHeading, { color: textSecondary }]}>
                PRESTIGE LEVEL ROADMAP
              </Text>
              <Text
                style={[styles.roadmapSubheading, { color: textSecondary }]}
              >
                Start + {MILESTONE_TIERS.length} earned levels • Tap any level to inspect
              </Text>
            </View>
            <View
              style={[
                styles.totalXpPill,
                {
                  backgroundColor: isDarkMode
                    ? Colors.MilestoneXpPillDarkBg
                    : Colors.MilestoneXpPillLightBg,
                  borderColor: isDarkMode
                    ? Colors.MilestoneXpPillDarkBorder
                    : Colors.MilestoneXpPillLightBorder,
                },
              ]}
            >
              <RegiusCoinIcon size={ResponsivePixels.size13} />
              <Text style={[styles.totalXpPillText, { color: textPrimary }]}>
                {formatCoins(totalCoins)}
              </Text>
            </View>
          </View>

          {/* Full-Screen Center Zigzag Game Road */}
          <ZigzagGameRoad
            tiers={MILESTONE_TIERS}
            currentTier={currentTier}
            nextTier={nextTier}
            totalCoins={totalCoins}
            onSelectTier={handleSelectCheckpoint}
            isDarkMode={isDarkMode}
          />

          {/* Footer brand watermark */}
          <DailyQuoteFooter
            screen="milestones"
            surface="canvas"
            containerStyle={styles.footerWatermarkSpacing}
            attribution={
              <>
                <Text
                  style={[
                    styles.craftedWithText,
                    { color: themeColors.CanvasWatermarkSubtext },
                  ]}
                >
                  Crafted with{' '}
                </Text>
                <Text style={styles.craftedWithHeart}>❤️</Text>
                <Text
                  style={[
                    styles.craftedWithText,
                    { color: themeColors.CanvasWatermarkSubtext },
                  ]}
                >
                  {' '}
                  in Ahmedabad, India
                </Text>
              </>
            }
            doodle={<MilestoneWatermarkDoodleSvg isDarkMode={isDarkMode} />}
          />
        </Animated.ScrollView>

        <MilestoneEntryCoinOverlay
          visible={celebrationPhase === 'active'}
          amount={celebrationAmount}
          targetRef={heroCoinAnchorRef}
          scrollOffsetY={scrollOffsetY}
          onArrive={handleCelebrationArrive}
          onSettle={handleCelebrationSettle}
        />
      </View>
  );
};

export default MilestoneFullScreenSheet;

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
  },
  headerContainer: {
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: ResponsivePixels.size16,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
    flex: 1,
  },
  headerTextCol: {
    flex: 1,
  },
  headerIconBadge: {
    width: ResponsivePixels.size36,
    height: ResponsivePixels.size36,
    borderRadius: ResponsivePixels.size18,
    backgroundColor: Colors.ToastWarningBadgeBgLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  headerTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
  },
  headerTitleScrolled: {
    color: Colors.PureWhite,
  },
  headerSubtitle: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    marginTop: ResponsivePixels.size1,
  },
  headerSubtitleScrolled: {
    color: withAlpha(Colors.PureWhite, 0.85),
  },
  closeBtn: {
    width: ResponsivePixels.size38,
    height: ResponsivePixels.size38,
    borderRadius: ResponsivePixels.size19,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  closeBtnScrolled: {
    backgroundColor: withAlpha(Colors.PureWhite, 0.2),
    borderColor: withAlpha(Colors.PureWhite, 0.4),
    borderBottomColor: withAlpha(Colors.PureWhite, 0.3),
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: ResponsivePixels.size16,
    paddingBottom: ResponsivePixels.size60,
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
    alignItems: 'flex-start',
    gap: ResponsivePixels.size12,
    marginBottom: ResponsivePixels.size16,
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
  tierBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size4,
  },
  heroTierTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size20,
    color: Colors.CreamBackground,
    flexShrink: 1,
  },
  heroSubtitle: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    color: withAlpha(Colors.PureWhite, 0.7),
    lineHeight: ResponsivePixels.size16,
  },
  heroBalanceColumn: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexShrink: 0,
  },
  heroBalanceColumnReflowed: {
    alignSelf: 'flex-end',
  },
  heroBalanceAmount: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size25,
    lineHeight: ResponsivePixels.size28,
    color: Colors.AccentYellow,
    textAlign: 'center',
    marginTop: ResponsivePixels.size3,
    fontVariant: ['tabular-nums'],
  },
  progressSection: {
    marginBottom: ResponsivePixels.size16,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size6,
  },
  progressLabelLeft: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
    color: withAlpha(Colors.PureWhite, 0.75),
    flex: 1,
  },
  progressLabelRight: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    color: Colors.AccentYellow,
  },
  progressBarTrack: {
    height: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size3,
    backgroundColor: withAlpha(Colors.PureWhite, 0.15),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size3,
  },
  maxTierSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
    marginBottom: ResponsivePixels.size16,
  },
  maxTierText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
    color: Colors.AccentYellow,
  },
  statsSummaryGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: ResponsivePixels.size14,
    borderTopWidth: 1,
    borderTopColor: withAlpha(Colors.PureWhite, 0.12),
  },
  statSummaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  statSummaryVal: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
    color: Colors.PureWhite,
    marginTop: ResponsivePixels.size4,
    marginBottom: ResponsivePixels.size1,
  },
  statSummaryLbl: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size10,
    color: withAlpha(Colors.PureWhite, 0.65),
  },
  statDivider: {
    width: 1,
    height: ResponsivePixels.size24,
    backgroundColor: withAlpha(Colors.PureWhite, 0.15),
  },
  xpGuideBox: {
    marginHorizontal: ResponsivePixels.size16,
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    padding: ResponsivePixels.size16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: ResponsivePixels.size24,
  },
  xpGuideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    marginBottom: ResponsivePixels.size8,
  },
  xpGuideTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
  },
  xpGuideRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: ResponsivePixels.size4,
  },
  xpGuideItem: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
  },
  xpHighlight: {
    fontFamily: Fonts.poppins.semiBold,
  },
  roadmapHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
    marginHorizontal: ResponsivePixels.size16,
    marginBottom: ResponsivePixels.size12,
  },
  roadmapHeaderTextCol: {
    flex: 1,
  },
  roadmapHeading: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    letterSpacing: 1.1,
  },
  roadmapSubheading: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size10,
    marginTop: ResponsivePixels.size1,
  },
  totalXpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
    paddingHorizontal: ResponsivePixels.size8,
    paddingVertical: ResponsivePixels.size3,
    borderRadius: ResponsivePixels.size12,
    borderWidth: 1,
  },
  totalXpPillText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size10_5,
  },

  // Footer watermark styles
  footerWatermarkSpacing: {
    paddingLeft: ResponsivePixels.size16,
    paddingRight: ResponsivePixels.size16,
    marginTop: ResponsivePixels.size28,
    marginBottom: ResponsivePixels.size24,
  },
  craftedWithText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size14,
  },
  craftedWithHeart: {
    fontSize: ResponsivePixels.size13_5,
  },
});
