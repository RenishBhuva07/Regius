import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  AccessibilityInfo,
  Vibration,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Path,
  Circle,
  Line,
  G,
} from 'react-native-svg';
import { ArrowRight, Sparkles } from 'lucide-react-native';
import { Fonts } from '../../../Theme/fonts';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import Colors, { withAlpha } from '../../../Assets/StyleUtilities/Colors';
import { RegiusCoinIcon } from '../../../Common/RegiusCoinIcon';
import { MilestoneEmblem } from '../../../Common/MilestoneEmblem';
import {
  formatCoins,
  MILESTONE_START,
  MILESTONE_TIERS,
  MilestoneTier,
} from '../../../Services/Milestone/MilestoneService';
import { resolveEncouragementMessage } from '../../../Services/Milestone/EncouragementService';
import { RegiusCopy } from '../../../Utils/regiusCopy';
import { useSettingsTheme } from './types';

const LAST_CELEBRATED_LEVEL_KEY = '@regius_last_celebrated_milestone_level';

interface MilestoneSectionProps {
  currentTier?: MilestoneTier | null;
  nextTier?: MilestoneTier | null;
  totalCoins?: number;
  tierProgress?: number;
  currentInTier?: number;
  requiredForTier?: number;
  completedTasksCount?: number;
  completedRemindersCount?: number;
  habitsFollowedCount?: number;
  isLoading?: boolean;
  onOpenMilestoneJourney: () => void;
}

const ALL_MILESTONES: MilestoneTier[] = [MILESTONE_START, ...MILESTONE_TIERS];

const VIEWBOX_WIDTH = 320;
const VIEWBOX_HEIGHT = 76;

function buildConstellationNodes(count: number): { x: number; y: number }[] {
  if (count <= 1) {
    return [{ x: VIEWBOX_WIDTH / 2, y: VIEWBOX_HEIGHT / 2 }];
  }
  const startX = 22;
  const endX = 290; // Generous right padding for final Regius crown + halo
  const stepX = (endX - startX) / (count - 1);
  return Array.from({ length: count }, (_, idx) => {
    const t = idx / (count - 1);
    const baseAscent = 56 - t * 36;
    const wave = idx === 0 || idx === count - 1 ? 0 : idx % 2 === 0 ? 4 : -4;
    return {
      x: Math.round((startX + idx * stepX) * 10) / 10,
      y: Math.round((baseAscent + wave) * 10) / 10,
    };
  });
}

const AMBIENT_STARS = [
  { cx: 44, cy: 16, r: 1.1, o: 0.35 },
  { cx: 88, cy: 14, r: 0.9, o: 0.25 },
  { cx: 126, cy: 62, r: 1.0, o: 0.28 },
  { cx: 166, cy: 14, r: 1.2, o: 0.32 },
  { cx: 206, cy: 60, r: 0.9, o: 0.22 },
  { cx: 246, cy: 54, r: 1.1, o: 0.3 },
  { cx: 274, cy: 48, r: 0.9, o: 0.25 },
];

const ConstellationArtwork: React.FC<{
  currentLevel: number;
  tierProgress: number;
  isUnavailable: boolean;
}> = React.memo(({ currentLevel, tierProgress, isUnavailable }) => {
  const nodes = useMemo(
    () => buildConstellationNodes(ALL_MILESTONES.length),
    [],
  );
  const lastIndex = nodes.length - 1;
  const clampedLevel = Math.max(0, Math.min(lastIndex, currentLevel));
  const safeTierProgress = Number.isFinite(tierProgress)
    ? Math.min(1, Math.max(0, tierProgress))
    : 0;
  const isCrownUnlocked = !isUnavailable && clampedLevel >= lastIndex;

  return (
    <View
      style={styles.constellationWrap}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden={true}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        fill="none"
      >
        <Defs>
          <RadialGradient id="activeStarGlow" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor={Colors.AccentYellow}
              stopOpacity={isUnavailable ? 0.08 : 0.45}
            />
            <Stop
              offset="100%"
              stopColor={Colors.AccentYellow}
              stopOpacity={0}
            />
          </RadialGradient>
          <RadialGradient id="summitCrownHalo" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor={Colors.ObsidianGold}
              stopOpacity={isCrownUnlocked ? 0.48 : 0.14}
            />
            <Stop
              offset="100%"
              stopColor={Colors.ObsidianGold}
              stopOpacity={0}
            />
          </RadialGradient>
          <LinearGradient id="roadmapCrownGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop
              offset="0%"
              stopColor={
                isCrownUnlocked
                  ? Colors.SvgGoldSheenLight
                  : Colors.SovereignCrestGold
              }
            />
            <Stop
              offset="55%"
              stopColor={
                isCrownUnlocked
                  ? Colors.ObsidianGoldAntique
                  : Colors.SovereignWarmGold
              }
            />
            <Stop
              offset="100%"
              stopColor={
                isCrownUnlocked
                  ? Colors.HabitBurnishedAmber
                  : Colors.Amber900
              }
            />
          </LinearGradient>
        </Defs>

        {/* Subtle orbital arcs */}
        <Path
          d="M 8 64 Q 160 12 312 24"
          stroke={withAlpha(Colors.PureWhite, 0.06)}
          strokeWidth={1}
        />
        <Path
          d="M 16 12 Q 160 60 308 10"
          stroke={withAlpha(Colors.PureWhite, 0.04)}
          strokeWidth={1}
        />

        {/* Ambient stars */}
        {AMBIENT_STARS.map((star, idx) => (
          <Circle
            key={`star-${idx}`}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={Colors.PureWhite}
            fillOpacity={star.o}
          />
        ))}

        {/* Connected constellation segments */}
        {nodes.map((node, idx) => {
          if (idx === lastIndex) return null;
          const next = nodes[idx + 1];
          const isUnlockedSegment = !isUnavailable && idx < clampedLevel;
          const isActiveSegment =
            !isUnavailable && idx === clampedLevel && safeTierProgress > 0;
          const partialX = node.x + (next.x - node.x) * safeTierProgress;
          const partialY = node.y + (next.y - node.y) * safeTierProgress;

          return (
            <React.Fragment key={`seg-${idx}`}>
              <Line
                x1={node.x}
                y1={node.y}
                x2={next.x}
                y2={next.y}
                stroke={
                  isUnlockedSegment
                    ? withAlpha(Colors.AccentYellow, 0.78)
                    : withAlpha(Colors.PureWhite, 0.18)
                }
                strokeWidth={isUnlockedSegment ? 1.9 : 1.1}
                strokeDasharray={isUnlockedSegment ? undefined : '3 4'}
                strokeLinecap="round"
              />
              {isActiveSegment && (
                <Line
                  x1={node.x}
                  y1={node.y}
                  x2={partialX}
                  y2={partialY}
                  stroke={withAlpha(Colors.AccentYellow, 0.75)}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              )}
            </React.Fragment>
          );
        })}

        {/* Active milestone radial halo (for non-crown nodes) */}
        {!isUnavailable && clampedLevel < lastIndex && (
          <Circle
            cx={nodes[clampedLevel].x}
            cy={nodes[clampedLevel].y}
            r={16}
            fill="url(#activeStarGlow)"
          />
        )}

        {/* Milestone nodes (0..last-1) and final official Regius Crown */}
        {nodes.map((node, idx) => {
          const isFinalCrown = idx === lastIndex;
          const isCompleted = !isUnavailable && idx < clampedLevel;
          const isCurrent = !isUnavailable && idx === clampedLevel;

          if (isFinalCrown) {
            return (
              <G key="node-crown" transform={`translate(${node.x}, ${node.y})`}>
                <Circle cx={0} cy={0} r={19} fill="url(#summitCrownHalo)" />
                {/* Official 3-peak Regius crown silhouette */}
                <Path
                  d="M -11 -4 L -5.5 0.5 L 0 -9.5 L 5.5 0.5 L 11 -4 L 11.5 8 Q 0 7 -11.5 8 Z"
                  fill="url(#roadmapCrownGrad)"
                  fillOpacity={isCrownUnlocked ? 0.98 : 0.24}
                  stroke={
                    isCrownUnlocked
                      ? Colors.GoldSparkleTint
                      : withAlpha(Colors.SovereignCrestGold, 0.75)
                  }
                  strokeWidth={isCrownUnlocked ? 1.4 : 1.15}
                  strokeLinejoin="round"
                />
                {/* Crown base band */}
                <Path
                  d="M -10.5 5.5 Q 0 4.5 10.5 5.5 L 11 8 Q 0 7 -11 8 Z"
                  fill={isCrownUnlocked ? Colors.Amber700 : Colors.Amber900}
                  fillOpacity={isCrownUnlocked ? 0.95 : 0.35}
                />
                {/* Peak jewels */}
                <Circle
                  cx={0}
                  cy={-9.5}
                  r={1.6}
                  fill={
                    isCrownUnlocked
                      ? Colors.GoldSparkleTint
                      : withAlpha(Colors.SovereignCrestGold, 0.75)
                  }
                />
                <Circle
                  cx={-11}
                  cy={-4}
                  r={1.2}
                  fill={
                    isCrownUnlocked
                      ? Colors.GoldSparkleTint
                      : withAlpha(Colors.SovereignCrestGold, 0.7)
                  }
                />
                <Circle
                  cx={11}
                  cy={-4}
                  r={1.2}
                  fill={
                    isCrownUnlocked
                      ? Colors.GoldSparkleTint
                      : withAlpha(Colors.SovereignCrestGold, 0.7)
                  }
                />
              </G>
            );
          }

          if (isCurrent) {
            return (
              <React.Fragment key={`node-${idx}`}>
                <Circle
                  cx={node.x}
                  cy={node.y}
                  r={7.5}
                  fill={withAlpha(Colors.AccentYellow, 0.22)}
                  stroke={Colors.AccentYellow}
                  strokeWidth={1.6}
                />
                <Circle
                  cx={node.x}
                  cy={node.y}
                  r={3.2}
                  fill={Colors.WarmActionTextCream}
                />
              </React.Fragment>
            );
          }

          if (isCompleted) {
            return (
              <React.Fragment key={`node-${idx}`}>
                <Circle
                  cx={node.x}
                  cy={node.y}
                  r={4.2}
                  fill={Colors.AccentYellow}
                  fillOpacity={0.92}
                />
                <Circle
                  cx={node.x}
                  cy={node.y}
                  r={1.6}
                  fill={Colors.NeroBlack}
                />
              </React.Fragment>
            );
          }

          return (
            <Circle
              key={`node-${idx}`}
              cx={node.x}
              cy={node.y}
              r={3.4}
              fill={Colors.RoadNodeLockedDarkBg}
              stroke={withAlpha(Colors.PureWhite, 0.28)}
              strokeWidth={1.15}
            />
          );
        })}
      </Svg>
    </View>
  );
});

export const MilestoneSection: React.FC<MilestoneSectionProps> = ({
  currentTier,
  nextTier,
  totalCoins,
  tierProgress,
  currentInTier,
  requiredForTier,
  completedTasksCount = 0,
  completedRemindersCount = 0,
  habitsFollowedCount = 0,
  isLoading = false,
  onOpenMilestoneJourney,
}) => {
  const { canvasTextPrimary } = useSettingsTheme();
  const { width, fontScale } = useWindowDimensions();

  const [reduceMotion, setReduceMotion] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(enabled => {
        if (active && typeof enabled === 'boolean') {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      enabled => {
        if (active) setReduceMotion(enabled);
      },
    );
    return () => {
      active = false;
      sub?.remove?.();
    };
  }, []);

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

  // One-time unlock celebration per milestone level
  useEffect(() => {
    if (!hasValidData || !currentTier) return;
    let active = true;
    AsyncStorage.getItem(LAST_CELEBRATED_LEVEL_KEY)
      .then(stored => {
        if (!active) return;
        if (stored === null) {
          AsyncStorage.setItem(
            LAST_CELEBRATED_LEVEL_KEY,
            String(currentTier.level),
          ).catch(() => {});
          return;
        }
        const prevLevel = parseInt(stored, 10);
        if (Number.isFinite(prevLevel) && currentTier.level > prevLevel) {
          setJustUnlocked(true);
          if (!reduceMotion) {
            Vibration.vibrate(25);
          }
          AsyncStorage.setItem(
            LAST_CELEBRATED_LEVEL_KEY,
            String(currentTier.level),
          ).catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [hasValidData, currentTier, reduceMotion]);

  // Gentle emblem glow when a milestone is unlocked (non-looping)
  useEffect(() => {
    if (reduceMotion) {
      glowAnim.setValue(0);
      return;
    }
    Animated.timing(glowAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [reduceMotion, glowAnim]);

  const isAtStart = hasValidData && currentTier!.level === 0;
  const isAtSummit =
    hasValidData &&
    !nextTier &&
    currentTier!.level >= MILESTONE_TIERS.length;

  const remainingCoins =
    hasValidData && nextTier
      ? Math.max(0, nextTier.minCoins - safeTotalCoins)
      : 0;

  const chapterLabel = !hasValidData
    ? 'YOUR JOURNEY'
    : `YOUR JOURNEY · CHAPTER ${String(currentTier!.level + 1).padStart(2, '0')}`;

  const rankTitle = !hasValidData ? 'Journey Progress' : currentTier!.title;

  const encouragement = useMemo(
    () =>
      resolveEncouragementMessage({
        completedTasksCount,
        completedRemindersCount,
        habitsFollowedCount,
        totalCoins: safeTotalCoins,
        tierProgress: safeProgress,
        hasNextTier: Boolean(nextTier),
        justUnlockedMilestone: justUnlocked,
      }),
    [
      completedTasksCount,
      completedRemindersCount,
      habitsFollowedCount,
      safeTotalCoins,
      safeProgress,
      nextTier,
      justUnlocked,
    ],
  );

  const safeInTier =
    typeof currentInTier === 'number' && Number.isFinite(currentInTier)
      ? Math.max(0, currentInTier)
      : isAtStart
      ? safeTotalCoins
      : Math.max(0, safeTotalCoins - (currentTier?.minCoins ?? 0));

  const safeRequired =
    typeof requiredForTier === 'number' && Number.isFinite(requiredForTier)
      ? Math.max(0, requiredForTier)
      : nextTier && currentTier
      ? Math.max(0, nextTier.minCoins - currentTier.minCoins)
      : 0;

  const progressPercentage = !hasValidData
    ? 0
    : isAtSummit
    ? 100
    : isAtStart && safeTotalCoins === 0
    ? 0
    : Math.round(safeProgress * 100);

  const unlockableLevelsCount = MILESTONE_TIERS.length;
  const milestoneCountLabel = `Start + ${unlockableLevelsCount} levels`;
  const isCompact = width < 350 || fontScale >= 1.25;

  const a11ySummary = !hasValidData
    ? 'Your Journey. Loading milestone progress.'
    : isAtSummit
    ? `Your Journey. ${rankTitle}. ${encouragement.message} ${formatCoins(
        safeTotalCoins,
      )}. ${milestoneCountLabel}. Final Regius crown unlocked. Explore Your Journey.`
    : `Your Journey. ${rankTitle}. ${encouragement.message} Your progress: ${formatCoins(
        safeTotalCoins,
      )}. Next milestone: ${nextTier?.title}, ${remainingCoins} coins to unlock. ${milestoneCountLabel}. Explore Your Journey.`;

  return (
    <View style={styles.sectionWrapper}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Sparkles
            size={ResponsivePixels.size18}
            color={Colors.AccentYellow}
            strokeWidth={2.4}
          />
          <Text style={[styles.sectionTitle, { color: canvasTextPrimary }]}>
            {RegiusCopy.journey.sectionTitle}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onOpenMilestoneJourney}
        accessibilityRole="button"
        accessibilityLabel={a11ySummary}
        style={({ pressed }) => [
          styles.cardShadowWrapper,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.card}>
          {/* Deep constellation gradient */}
          <View
            pointerEvents="none"
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            style={StyleSheet.absoluteFill}
          >
            <Svg width="100%" height="100%" preserveAspectRatio="none">
              <Defs>
                <LinearGradient
                  id="constellationBg"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <Stop offset="0%" stopColor={Colors.DarkBackground} />
                  <Stop offset="55%" stopColor={Colors.DarkProfileCardBg} />
                  <Stop offset="100%" stopColor={Colors.NeroBlack} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#constellationBg)" />
            </Svg>
          </View>

          <View style={styles.cardContent}>
            {/* 1. Contextual Journey Label + Milestone Count */}
            <View style={styles.topLabelRow}>
              <Text style={styles.chapterLabel} numberOfLines={1}>
                {chapterLabel}
              </Text>
              <Text style={styles.milestoneCountLabel}>
                {milestoneCountLabel}
              </Text>
            </View>

            {/* 2. Constellation Artwork */}
            <ConstellationArtwork
              currentLevel={hasValidData ? currentTier!.level : 0}
              tierProgress={safeProgress}
              isUnavailable={!hasValidData}
            />

            {/* 3 & 4. Current Milestone Emblem + Name */}
            <View style={styles.emblemTitleRow}>
              <Animated.View
                style={[
                  styles.emblemBadge,
                  !reduceMotion && {
                    opacity: glowAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }),
                  },
                ]}
              >
                <MilestoneEmblem
                  level={hasValidData ? currentTier!.level : 0}
                  size={ResponsivePixels.size20}
                  color={Colors.AccentYellow}
                  strokeWidth={2.2}
                />
              </Animated.View>

              <View style={styles.titleBlock}>
                <Text style={styles.milestoneTitle} numberOfLines={2}>
                  {rankTitle}
                </Text>
                {/* 5. Contextual Encouragement Message */}
                <Text style={styles.encouragementText} numberOfLines={2}>
                  {hasValidData
                    ? encouragement.message
                    : 'Loading your journey progress...'}
                </Text>
              </View>
            </View>

            {/* 6. Regius Coins Balance */}
            <View style={styles.progressBalanceRow}>
              <Text style={styles.progressPrefix}>
                {RegiusCopy.journey.progressPrefix}
              </Text>
              <View style={styles.coinValueRow}>
                <RegiusCoinIcon size={ResponsivePixels.size14} />
                <Text style={styles.coinValueText}>
                  {hasValidData ? `${safeTotalCoins.toLocaleString()} Regius Coins` : '—'}
                </Text>
              </View>
            </View>

            {/* 7, 8, 9. Next Milestone + Remaining + Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progressPercentage}%`,
                    },
                  ]}
                />
              </View>

              <View
                style={[
                  styles.nextMilestoneRow,
                  isCompact && styles.nextMilestoneRowStacked,
                ]}
              >
                {hasValidData && nextTier ? (
                  <>
                    <View style={styles.nextLeft}>
                      <Text style={styles.nextTitleText} numberOfLines={1}>
                        {RegiusCopy.journey.nextMilestonePrefix}{' '}
                        <Text style={styles.nextTitleHighlight}>
                          {nextTier.title}
                        </Text>
                      </Text>
                      <Text style={styles.remainingText}>
                        {`${remainingCoins.toLocaleString()} coins to unlock`}
                      </Text>
                    </View>
                    <Text style={styles.ratioText}>
                      {`${safeInTier.toLocaleString()} of ${safeRequired.toLocaleString()} coins`}
                    </Text>
                  </>
                ) : hasValidData && isAtSummit ? (
                  <Text style={styles.summitNote}>
                    {RegiusCopy.journey.allMilestonesComplete}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* 11. Explore Your Journey CTA */}
            <View style={styles.exploreRow}>
              <Text style={styles.exploreText}>
                {RegiusCopy.journey.exploreAction}
              </Text>
              <ArrowRight
                size={ResponsivePixels.size15}
                color={Colors.AccentYellow}
                strokeWidth={2.4}
              />
            </View>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionWrapper: {
    marginBottom: ResponsivePixels.size24,
  },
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
    fontSize: ResponsivePixels.size18,
  },
  cardShadowWrapper: {
    borderRadius: ResponsivePixels.size22,
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.992 }],
  },
  card: {
    borderRadius: ResponsivePixels.size22,
    overflow: 'hidden',
    backgroundColor: Colors.NeroBlack,
    borderWidth: 1.5,
    borderColor: withAlpha(Colors.AccentYellow, 0.28),
  },
  cardContent: {
    padding: ResponsivePixels.size18,
    gap: ResponsivePixels.size12,
  },
  topLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
  },
  chapterLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11,
    letterSpacing: 0.8,
    color: withAlpha(Colors.AccentYellow, 0.9),
    flexShrink: 1,
  },
  milestoneCountLabel: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11,
    color: withAlpha(Colors.PureWhite, 0.58),
  },
  constellationWrap: {
    width: '100%',
    height: ResponsivePixels.size76,
    borderRadius: ResponsivePixels.size14,
    backgroundColor: withAlpha(Colors.PureBlack, 0.24),
    borderWidth: 1,
    borderColor: withAlpha(Colors.PureWhite, 0.06),
    overflow: 'hidden',
  },
  emblemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
  },
  emblemBadge: {
    width: ResponsivePixels.size44,
    height: ResponsivePixels.size44,
    borderRadius: ResponsivePixels.size22,
    backgroundColor: withAlpha(Colors.AccentYellow, 0.14),
    borderWidth: 1.5,
    borderColor: withAlpha(Colors.AccentYellow, 0.45),
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleBlock: {
    flex: 1,
    gap: ResponsivePixels.size2,
  },
  milestoneTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size20,
    lineHeight: ResponsivePixels.size25,
    color: Colors.PureWhite,
  },
  encouragementText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size18,
    color: withAlpha(Colors.PureWhite, 0.78),
  },
  progressBalanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size6,
    paddingTop: ResponsivePixels.size4,
  },
  progressPrefix: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
    color: withAlpha(Colors.PureWhite, 0.65),
  },
  coinValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  coinValueText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13,
    color: Colors.AccentYellow,
  },
  progressContainer: {
    gap: ResponsivePixels.size8,
  },
  progressTrack: {
    height: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size4,
    backgroundColor: withAlpha(Colors.PureWhite, 0.12),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size4,
    backgroundColor: Colors.AccentYellow,
  },
  nextMilestoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
  },
  nextMilestoneRowStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  nextLeft: {
    flex: 1,
    gap: ResponsivePixels.size1,
  },
  nextTitleText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    color: withAlpha(Colors.PureWhite, 0.72),
  },
  nextTitleHighlight: {
    fontFamily: Fonts.poppins.semiBold,
    color: Colors.PureWhite,
  },
  remainingText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    color: withAlpha(Colors.PureWhite, 0.56),
  },
  ratioText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
    color: withAlpha(Colors.AccentYellow, 0.85),
  },
  summitNote: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12_5,
    color: Colors.AccentYellow,
  },
  exploreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: ResponsivePixels.size10,
    borderTopWidth: 1,
    borderTopColor: withAlpha(Colors.PureWhite, 0.1),
    minHeight: ResponsivePixels.size32,
  },
  exploreText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13_5,
    color: Colors.AccentYellow,
  },
});

export default MilestoneSection;
