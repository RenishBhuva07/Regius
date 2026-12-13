import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Path,
  Circle,
} from 'react-native-svg';
import {
  Award,
  ArrowRight,
  Compass,
  Crown,
} from 'lucide-react-native';
import { Fonts } from '../../../Theme/fonts';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import Colors, { withAlpha } from '../../../Assets/StyleUtilities/Colors';
import { Badge } from '../../../Common/Badge';
import { RegiusCoinIcon } from '../../../Common/RegiusCoinIcon';
import {
  formatCoins,
  MILESTONE_TIERS,
  MilestoneTier,
} from '../../../Services/Milestone/MilestoneService';
import { useSettingsTheme } from './types';

interface MilestoneSectionProps {
  currentTier?: MilestoneTier | null;
  nextTier?: MilestoneTier | null;
  totalCoins?: number;
  tierProgress?: number;
  currentInTier?: number;
  requiredForTier?: number;
  isLoading?: boolean;
  onOpenMilestoneJourney: () => void;
}

const JourneyRoutePreview: React.FC<{
  level: number;
  hasNextTier: boolean;
  accentColor: string;
  isUnavailable: boolean;
}> = React.memo(({ level, hasNextTier, accentColor, isUnavailable }) => {
  const isAtStart = level === 0;
  const isAtSummit = !hasNextTier && level >= MILESTONE_TIERS.length;

  const markerCenter = isAtStart
    ? { x: 22, y: 52 }
    : isAtSummit
    ? { x: 66, y: 20 }
    : { x: 44, y: 36 };

  const routeDashColor = isUnavailable
    ? withAlpha(Colors.PureWhite, 0.16)
    : isAtSummit
    ? withAlpha(Colors.ObsidianGold, 0.55)
    : withAlpha(Colors.AccentYellow, 0.42);

  return (
    <View
      style={styles.routeArtBox}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 92 70"
        fill="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="routeNodeGlow" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor={isAtSummit ? Colors.ObsidianGold : accentColor}
              stopOpacity={isUnavailable ? 0.08 : 0.34}
            />
            <Stop
              offset="100%"
              stopColor={isAtSummit ? Colors.ObsidianGold : accentColor}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>

        {/* Softly recessed winding route */}
        <Path
          d="M 12 60 C 26 56, 32 42, 46 35 C 60 28, 66 20, 78 14"
          stroke={withAlpha(Colors.PureBlack, 0.45)}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <Path
          d="M 12 60 C 26 56, 32 42, 46 35 C 60 28, 66 20, 78 14"
          stroke={withAlpha(Colors.PureWhite, 0.09)}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <Path
          d="M 12 60 C 26 56, 32 42, 46 35 C 60 28, 66 20, 78 14"
          stroke={routeDashColor}
          strokeWidth={1.6}
          strokeDasharray="3 4"
          strokeLinecap="round"
        />

        {/* Ambient glow behind active marker */}
        {!isUnavailable && (
          <Circle
            cx={markerCenter.x}
            cy={markerCenter.y}
            r={21}
            fill="url(#routeNodeGlow)"
          />
        )}

        {/* Next checkpoint node */}
        {!isUnavailable && hasNextTier && (
          <>
            <Circle
              cx={74}
              cy={16}
              r={6.5}
              fill={Colors.RoadNodeLockedDarkBg}
              stroke={withAlpha(Colors.WarmActionTextCream, 0.36)}
              strokeWidth={1.2}
            />
            <Circle
              cx={74}
              cy={16}
              r={2.2}
              fill={withAlpha(Colors.AccentYellow, 0.75)}
            />
          </>
        )}
      </Svg>

      {/* Active checkpoint emblem */}
      {!isUnavailable && (
        <View
          style={[
            styles.markerDisc,
            {
              left: markerCenter.x - ResponsivePixels.size14,
              top: markerCenter.y - ResponsivePixels.size14,
              backgroundColor: isAtSummit
                ? Colors.ObsidianGoldAntique
                : isAtStart
                ? Colors.DarkCardBevelSurface
                : accentColor,
              borderColor: isAtSummit
                ? Colors.GoldSparkleTint
                : isAtStart
                ? withAlpha(Colors.AccentYellow, 0.7)
                : withAlpha(Colors.WarmActionTextCream, 0.65),
            },
          ]}
        >
          {isAtStart ? (
            <Compass
              size={ResponsivePixels.size14}
              color={Colors.AccentYellow}
              strokeWidth={2.3}
            />
          ) : isAtSummit ? (
            <Crown
              size={ResponsivePixels.size15}
              color={Colors.NoirBlack}
              strokeWidth={2.5}
            />
          ) : (
            <Award
              size={ResponsivePixels.size14}
              color={Colors.WarmActionTextCream}
              strokeWidth={2.4}
            />
          )}
        </View>
      )}
    </View>
  );
});

export const MilestoneSection: React.FC<MilestoneSectionProps> = ({
  currentTier,
  nextTier,
  totalCoins,
  tierProgress,
  isLoading = false,
  onOpenMilestoneJourney,
}) => {
  const { canvasTextPrimary, isDarkMode } = useSettingsTheme();
  const { width, fontScale } = useWindowDimensions();

  const hasValidData =
    !isLoading &&
    Boolean(currentTier) &&
    typeof totalCoins === 'number' &&
    Number.isFinite(totalCoins);

  const safeTotalCoins = hasValidData ? Math.max(0, totalCoins as number) : 0;
  const safeProgress =
    hasValidData && typeof tierProgress === 'number' && Number.isFinite(tierProgress)
      ? Math.min(1, Math.max(0, tierProgress))
      : 0;

  const isAtStart = hasValidData && currentTier!.level === 0;
  const isAtSummit =
    hasValidData &&
    !nextTier &&
    currentTier!.level >= MILESTONE_TIERS.length;

  const remainingCoins =
    hasValidData && nextTier
      ? Math.max(0, nextTier.minCoins - safeTotalCoins)
      : 0;

  const levelBadgeLabel = !hasValidData
    ? ''
    : isAtStart
    ? 'START'
    : `Level ${currentTier!.level}`;

  const rankTitle = !hasValidData
    ? 'Journey Progress'
    : currentTier!.title;

  const progressPercentage = !hasValidData
    ? 0
    : isAtSummit
    ? 100
    : isAtStart && safeTotalCoins === 0
    ? 0
    : Math.round(safeProgress * 100);

  const showIllustration = width >= 340 && fontScale < 1.3;
  const showLevelCount = width >= 350 && fontScale < 1.3;

  const accessibilitySummary = !hasValidData
    ? isLoading
      ? 'Milestones and Unlocks. Syncing milestone progress. View Journey, opens 7-level roadmap.'
      : 'Milestones and Unlocks. Milestone progress temporarily unavailable. View Journey, opens 7-level roadmap.'
    : isAtSummit
    ? `${rankTitle}, ${levelBadgeLabel}, ${formatCoins(safeTotalCoins)}, Royal Summit reached. View Journey, opens 7-level roadmap.`
    : `${rankTitle}, ${levelBadgeLabel}, ${formatCoins(safeTotalCoins)}, ${formatCoins(remainingCoins)} to ${nextTier?.title ?? 'next rank'}. View Journey, opens 7-level roadmap.`;

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Award
            size={ResponsivePixels.size18}
            color={Colors.AccentYellow}
            strokeWidth={2.4}
          />
          <Text style={[styles.sectionTitle, { color: canvasTextPrimary }]}>
            Milestones & Unlocks
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onOpenMilestoneJourney}
        accessibilityRole="button"
        accessibilityLabel={accessibilitySummary}
        style={({ pressed }) => [
          styles.cardOuter,
          {
            shadowColor: isDarkMode
              ? Colors.PureBlack
              : Colors.MidnightIndigo,
          },
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardSurface}>
          {/* Graphite-to-plum gradient backdrop */}
          <View
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 360 164"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
            >
              <Defs>
                <LinearGradient
                  id="milestoneCardGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <Stop offset="0%" stopColor={Colors.SvgTabTopSlate} />
                  <Stop offset="54%" stopColor={Colors.NeroBlack} />
                  <Stop offset="100%" stopColor={Colors.MidnightIndigo} />
                </LinearGradient>
                <RadialGradient
                  id="milestonePlumAura"
                  cx="88%"
                  cy="24%"
                  rx="48%"
                  ry="55%"
                >
                  <Stop
                    offset="0%"
                    stopColor={Colors.VioletDeepAccent}
                    stopOpacity={0.22}
                  />
                  <Stop
                    offset="100%"
                    stopColor={Colors.NeroBlack}
                    stopOpacity={0}
                  />
                </RadialGradient>
              </Defs>
              <Rect
                width="100%"
                height="100%"
                fill="url(#milestoneCardGrad)"
              />
              <Rect
                width="100%"
                height="100%"
                fill="url(#milestonePlumAura)"
              />
            </Svg>
          </View>

          {/* Top row: Rank + Coins on left, compact route artwork on right */}
          <View style={styles.topRow}>
            <View style={styles.leftCol}>
              <View style={styles.rankHeaderRow}>
                <Text style={styles.rankTitle}>{rankTitle}</Text>
                {hasValidData && currentTier && (
                  <Badge
                    label={levelBadgeLabel}
                    variant={currentTier.badgeVariant}
                    size="sm"
                  />
                )}
              </View>

              {hasValidData ? (
                <View style={styles.totalCoinsRow}>
                  <RegiusCoinIcon size={ResponsivePixels.size16} />
                  <Text style={styles.totalXpText}>
                    {formatCoins(safeTotalCoins)}
                  </Text>
                </View>
              ) : (
                <Text style={styles.unavailableStatusText}>
                  {isLoading
                    ? 'Syncing milestone progress...'
                    : 'Progress temporarily unavailable'}
                </Text>
              )}
            </View>

            {showIllustration && (
              <JourneyRoutePreview
                level={hasValidData ? currentTier!.level : 0}
                hasNextTier={hasValidData ? Boolean(nextTier) : true}
                accentColor={
                  hasValidData && currentTier
                    ? currentTier.accentColor
                    : Colors.MilestoneSlate
                }
                isUnavailable={!hasValidData}
              />
            )}
          </View>

          {/* Integrated progress track & single goal message */}
          <View style={styles.progressSection}>
            <Text style={styles.progressGoalText}>
              {!hasValidData ? (
                isLoading ? (
                  'Loading your 7-level roadmap...'
                ) : (
                  'Tap to open your 7-level roadmap'
                )
              ) : isAtSummit ? (
                <Text style={styles.summitReachedText}>
                  Royal Summit reached
                </Text>
              ) : nextTier ? (
                <>
                  <Text style={styles.progressHighlight}>
                    {formatCoins(remainingCoins)}
                  </Text>
                  {` to ${nextTier.title}`}
                </>
              ) : null}
            </Text>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progressPercentage}%`,
                    backgroundColor: isAtSummit
                      ? Colors.ObsidianGold
                      : Colors.AccentYellow,
                  },
                ]}
              />
            </View>
          </View>

          {/* Single-card footer CTA */}
          <View style={styles.footerRow}>
            <Text style={styles.footerCtaText}>View Journey</Text>
            <View style={styles.footerRight}>
              {showLevelCount && (
                <Text style={styles.footerLevelsText}>
                  {`${MILESTONE_TIERS.length} levels`}
                </Text>
              )}
              <ArrowRight
                size={ResponsivePixels.size15}
                color={Colors.AccentYellow}
                strokeWidth={2.3}
              />
            </View>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: ResponsivePixels.size24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ResponsivePixels.size12,
    paddingHorizontal: ResponsivePixels.size2,
  },
  sectionTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  sectionTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
    letterSpacing: -0.2,
  },
  cardOuter: {
    borderRadius: ResponsivePixels.size20,
    shadowOffset: { width: 0, height: ResponsivePixels.size6 },
    shadowOpacity: 0.24,
    shadowRadius: ResponsivePixels.size12,
    elevation: 5,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.988 }],
  },
  cardSurface: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: ResponsivePixels.size1,
    borderColor: withAlpha(Colors.WarmActionTextCream, 0.22),
    backgroundColor: Colors.NeroBlack,
    paddingHorizontal: ResponsivePixels.size16,
    paddingTop: ResponsivePixels.size16,
    paddingBottom: ResponsivePixels.size14,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size12,
  },
  leftCol: {
    flex: 1,
    flexShrink: 1,
    gap: ResponsivePixels.size6,
  },
  rankHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  rankTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size16,
    lineHeight: ResponsivePixels.size21,
    color: Colors.WarmActionTextCream,
    flexShrink: 1,
  },
  totalCoinsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  totalXpText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
    color: Colors.AccentYellow,
    letterSpacing: 0.1,
  },
  unavailableStatusText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    color: Colors.CoolSilverSubtitle,
  },
  routeArtBox: {
    width: ResponsivePixels.size92,
    height: ResponsivePixels.size70,
    flexShrink: 0,
  },
  markerDisc: {
    position: 'absolute',
    width: ResponsivePixels.size28,
    height: ResponsivePixels.size28,
    borderRadius: ResponsivePixels.size14,
    borderWidth: ResponsivePixels.size1_5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    marginTop: ResponsivePixels.size12,
    gap: ResponsivePixels.size7,
  },
  progressGoalText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size17,
    color: Colors.BriefingSilverText,
  },
  progressHighlight: {
    fontFamily: Fonts.poppins.semiBold,
    color: Colors.AccentYellow,
  },
  summitReachedText: {
    fontFamily: Fonts.poppins.semiBold,
    color: Colors.AccentYellow,
  },
  progressTrack: {
    height: ResponsivePixels.size5,
    borderRadius: ResponsivePixels.size3,
    backgroundColor: withAlpha(Colors.PureWhite, 0.12),
    borderWidth: ResponsivePixels.size0_5,
    borderColor: withAlpha(Colors.PureWhite, 0.08),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size3,
  },
  footerRow: {
    marginTop: ResponsivePixels.size12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerCtaText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
    color: Colors.WarmActionTextCream,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  footerLevelsText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.CoolSilverSubtitle,
  },
});

export default MilestoneSection;
