import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  Vibration,
} from 'react-native';
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import {
  Crown,
  Flag,
  Compass,
  CheckCircle2,
} from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import { Fonts } from '../../../Theme/fonts';
import {
  formatCoins,
  MILESTONE_START,
  MilestoneTier,
} from '../../../Services/Milestone/MilestoneService';
import { ThreeDStatusBadge } from './ThreeDStatusBadge';
import {
  CROWN_BADGE_CENTER_Y,
  CROWN_HEIGHT,
  CROWN_WIDTH,
  Level7CrownVisualState,
  Level7SummitCrown,
} from './Level7SummitCrown';
import { RegiusCoinIcon } from '../../../Common/RegiusCoinIcon';
import { MilestoneEmblem } from '../../../Common/MilestoneEmblem';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';

const { width: screenWidth } = Dimensions.get('window');

interface ZigzagGameRoadProps {
  tiers: MilestoneTier[];
  currentTier: MilestoneTier;
  nextTier: MilestoneTier | null;
  totalCoins: number;
  onSelectTier: (tier: MilestoneTier) => void;
  isDarkMode: boolean;
}

interface RoadPoint {
  x: number;
  y: number;
}

type TooltipDirection = 'left' | 'right' | 'top' | 'bottom';

/** Shared speech-bubble pointer + seam mask so milestone cards and You're Here share one silhouette system. */
const TooltipPointer: React.FC<{
  direction: TooltipDirection;
  backgroundColor: string;
  borderColor: string;
  compact?: boolean;
}> = ({ direction, backgroundColor, borderColor, compact = false }) => {
  const pointerStyle =
    direction === 'left'
      ? compact
        ? styles.tooltipPointerLeftCompact
        : styles.tooltipPointerLeft
      : direction === 'right'
      ? compact
        ? styles.tooltipPointerRightCompact
        : styles.tooltipPointerRight
      : direction === 'top'
      ? styles.tooltipPointerTop
      : styles.tooltipPointerBottomCompact;

  const maskStyle =
    direction === 'left'
      ? styles.tooltipSeamMaskLeft
      : direction === 'right'
      ? styles.tooltipSeamMaskRight
      : direction === 'top'
      ? styles.tooltipSeamMaskTop
      : styles.tooltipSeamMaskBottom;

  const isHorizontal = direction === 'left' || direction === 'right';

  return (
    <>
      <View
        pointerEvents="none"
        style={[
          styles.tooltipPointer,
          compact && styles.tooltipPointerCompact,
          pointerStyle,
          { backgroundColor, borderColor },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          isHorizontal
            ? compact
              ? styles.tooltipSeamMaskVerticalCompact
              : styles.tooltipSeamMaskVertical
            : compact
            ? styles.tooltipSeamMaskHorizontalCompact
            : styles.tooltipSeamMaskTop,
          maskStyle,
          { backgroundColor },
        ]}
      />
    </>
  );
};

/** Subtle upper-right decorative milestone emblem watermark, clipped cleanly inside the card bounds. */
const CardWatermark: React.FC<{
  level: number;
  accentColor: string;
  isDarkMode: boolean;
}> = ({ level, accentColor, isDarkMode }) => (
  <View
    pointerEvents="none"
    accessible={false}
    importantForAccessibility="no-hide-descendants"
    accessibilityElementsHidden
    style={styles.watermarkClipWrap}
  >
    <View style={styles.watermarkIconPos}>
      <MilestoneEmblem
        level={level}
        size={ResponsivePixels.size52}
        color={withAlpha(accentColor, isDarkMode ? 0.18 : 0.15)}
        strokeWidth={1.35}
      />
    </View>
  </View>
);

export const ZigzagGameRoad: React.FC<ZigzagGameRoadProps> = ({
  tiers,
  currentTier,
  nextTier,
  totalCoins,
  onSelectTier,
  isDarkMode,
}) => {
  const trackWidth = screenWidth - ResponsivePixels.size20;
  const startCoord: RoadPoint = {
    x: trackWidth * 0.64,
    y: ResponsivePixels.scale(48),
  };

  const firstLevelY = ResponsivePixels.scale(170);
  const levelStepY = ResponsivePixels.scale(145);

  // Derive checkpoint coordinates dynamically from rank data
  const nodeCoords: RoadPoint[] = tiers.map((_, index) => {
    const isFinalSummit = index === tiers.length - 1;
    if (isFinalSummit) {
      return {
        x: trackWidth * 0.5,
        y: firstLevelY + index * levelStepY + ResponsivePixels.scale(46),
      };
    }
    const isLeft = index % 2 === 0;
    return {
      x: isLeft ? trackWidth * 0.28 : trackWidth * 0.72,
      y: firstLevelY + index * levelStepY,
    };
  });

  const lastNodeCoord = nodeCoords[nodeCoords.length - 1] || startCoord;
  const summitCrownTop = lastNodeCoord.y - CROWN_BADGE_CENTER_Y;
  const trackHeight =
    summitCrownTop + CROWN_HEIGHT + ResponsivePixels.scale(116);

  // Smooth cubic Bezier S-curve connecting two road points
  const buildBezierPath = (p1: RoadPoint, p2: RoadPoint): string => {
    const dy = p2.y - p1.y;
    return `M ${p1.x} ${p1.y} C ${p1.x} ${p1.y + dy * 0.55}, ${p2.x} ${
      p2.y - dy * 0.55
    }, ${p2.x} ${p2.y}`;
  };

  // All road segments: Start -> Level 1, then Level i -> Level i+1 (final segment terminates behind Level 7 crown)
  const roadSegments = [
    ...(nodeCoords.length > 0
      ? [
          {
            key: 'seg-start',
            d: buildBezierPath(startCoord, nodeCoords[0]),
            unlocked: totalCoins >= tiers[0].minCoins,
          },
        ]
      : []),
    ...nodeCoords.slice(0, -1).map((coord, i) => {
      const isFinalSegment = i === nodeCoords.length - 2;
      const target = isFinalSegment
        ? {
            x: nodeCoords[i + 1].x,
            y: nodeCoords[i + 1].y - ResponsivePixels.size12,
          }
        : nodeCoords[i + 1];
      return {
        key: `seg-${i}`,
        d: buildBezierPath(coord, target),
        unlocked: totalCoins >= tiers[i + 1].minCoins,
      };
    }),
  ];

  const curbColor = isDarkMode
    ? withAlpha(Colors.PureWhite, 0.22)
    : Colors.WarmHeaderBottomBevel;
  const asphaltColor = isDarkMode
    ? Colors.RoadLabelDarkBg
    : Colors.RoadAsphaltLight;
  const textPrimary = isDarkMode ? Colors.PureWhite : Colors.DarkBackground;
  const textSecondary = isDarkMode ? Colors.MilestoneSlate : Colors.Gray500;
  const summitTier = tiers[tiers.length - 1];
  const isAtStart = currentTier.level === 0;
  const formatLevelCode = (level: number): string =>
    `LEVEL ${String(level).padStart(2, '0')}`;

  // Compute unified tooltip-style You're Here indicator from actual checkpoint geometry
  const renderYouAreHereIndicator = () => {
    const tooltipBg = isDarkMode ? Colors.RoadLabelDarkBg : Colors.PureWhite;

    if (isAtStart) {
      const startAccent = MILESTONE_START.accentColor;
      return (
        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.youAreHereTooltip,
            {
              left: startCoord.x + ResponsivePixels.size28,
              top: startCoord.y - ResponsivePixels.size14,
              backgroundColor: tooltipBg,
              borderColor: startAccent,
              borderBottomColor: withAlpha(startAccent, 0.72),
            },
          ]}
        >
          <TooltipPointer
            direction="left"
            backgroundColor={tooltipBg}
            borderColor={startAccent}
            compact
          />
          <View style={styles.youAreHereContent}>
            <View
              style={[styles.youAreHereDot, { backgroundColor: startAccent }]}
            />
            <Text style={[styles.youAreHereText, { color: textPrimary }]}>
              You&apos;re here
            </Text>
          </View>
        </View>
      );
    }

    const currentIdx = tiers.findIndex(t => t.level === currentTier.level);
    if (currentIdx < 0 || !nodeCoords[currentIdx]) {
      return null;
    }
    const coord = nodeCoords[currentIdx];
    const isFinalCrown = currentIdx === tiers.length - 1;
    const accent = currentTier.accentColor || Colors.AccentYellow;

    if (isFinalCrown) {
      return (
        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.youAreHereTooltip,
            {
              left: coord.x + CROWN_WIDTH / 2 + ResponsivePixels.size6,
              top: coord.y - ResponsivePixels.size14,
              backgroundColor: tooltipBg,
              borderColor: accent,
              borderBottomColor: Colors.Amber700,
            },
          ]}
        >
          <TooltipPointer
            direction="left"
            backgroundColor={tooltipBg}
            borderColor={accent}
            compact
          />
          <View style={styles.youAreHereContent}>
            <View style={[styles.youAreHereDot, { backgroundColor: accent }]} />
            <Text style={[styles.youAreHereText, { color: textPrimary }]}>
              You&apos;re here
            </Text>
          </View>
        </View>
      );
    }

    return (
      <View
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.youAreHereTooltip,
          {
            left: coord.x - ResponsivePixels.size44,
            top: coord.y - ResponsivePixels.size64,
            backgroundColor: tooltipBg,
            borderColor: accent,
            borderBottomColor: withAlpha(accent, 0.72),
          },
        ]}
      >
        <TooltipPointer
          direction="bottom"
          backgroundColor={tooltipBg}
          borderColor={accent}
          compact
        />
        <View style={styles.youAreHereContent}>
          <View style={[styles.youAreHereDot, { backgroundColor: accent }]} />
          <Text style={[styles.youAreHereText, { color: textPrimary }]}>
            You&apos;re here
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View
      style={[styles.container, { width: trackWidth, height: trackHeight }]}
    >
      {/* Decorative SVG serpentine road — excluded from touch and accessibility focus */}
      <Svg
        width={trackWidth}
        height={trackHeight}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Defs>
          <LinearGradient id="goldHighway" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={Colors.AccentYellow} />
            <Stop offset="100%" stopColor={Colors.HabitBurnishedAmber} />
          </LinearGradient>
        </Defs>

        {roadSegments.map(seg => (
          <React.Fragment key={seg.key}>
            <Path
              d={seg.d}
              stroke={curbColor}
              strokeWidth={ResponsivePixels.size48}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d={seg.d}
              stroke={asphaltColor}
              strokeWidth={ResponsivePixels.size40}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d={seg.d}
              stroke={
                seg.unlocked
                  ? Colors.AccentYellow
                  : withAlpha(Colors.PureWhite, 0.24)
              }
              strokeWidth={seg.unlocked ? 3.2 : 2.5}
              strokeDasharray="8 6"
              strokeLinecap="round"
              fill="none"
            />
          </React.Fragment>
        ))}
      </Svg>

      {/* ── START TRAILHEAD MARKER (0 Coins, outside numbered ranks) ── */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => {
          Vibration.vibrate(20);
          onSelectTier(MILESTONE_START);
        }}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Start, ${MILESTONE_START.title}, ${formatCoins(
          MILESTONE_START.minCoins,
        )}${isAtStart ? ', current position' : ''}. Tap to inspect details`}
        style={[
          styles.startTrailheadRow,
          {
            top: startCoord.y - ResponsivePixels.size22,
            left: ResponsivePixels.size8,
            right: ResponsivePixels.size8,
          },
        ]}
      >
        <View
          style={[
            styles.startCard,
            {
              backgroundColor: isDarkMode
                ? Colors.RoadLabelDarkBg
                : Colors.PureWhite,
              borderColor: isAtStart
                ? Colors.AccentYellow
                : isDarkMode
                ? withAlpha(Colors.PureWhite, 0.14)
                : Colors.RoadLabelLightBorder,
              borderBottomColor: isAtStart
                ? Colors.HabitBurnishedAmber
                : isDarkMode
                ? Colors.RoadLabelDarkBevel
                : Colors.RoadLabelLightBevel,
            },
          ]}
        >
          <TooltipPointer
            direction="right"
            backgroundColor={
              isDarkMode ? Colors.RoadLabelDarkBg : Colors.PureWhite
            }
            borderColor={
              isAtStart
                ? Colors.AccentYellow
                : isDarkMode
                ? withAlpha(Colors.PureWhite, 0.14)
                : Colors.RoadLabelLightBorder
            }
          />
          <CardWatermark
            level={MILESTONE_START.level}
            accentColor={MILESTONE_START.accentColor}
            isDarkMode={isDarkMode}
          />
          <View style={styles.cardContentLayer}>
            <View style={styles.cardTopRow}>
            <Text
              style={[
                styles.cardLevelLabel,
                {
                  color: isDarkMode
                    ? MILESTONE_START.accentColor
                    : Colors.Slate600,
                },
              ]}
            >
              START
            </Text>
          </View>
          <Text
            style={[styles.startTitle, { color: textPrimary }]}
            numberOfLines={2}
          >
            {MILESTONE_START.title}
          </Text>
          <View style={styles.cardBottomRow}>
            <View style={styles.coinInlineRow}>
              <RegiusCoinIcon size={ResponsivePixels.size11} />
              <Text style={[styles.xpSubtext, { color: textSecondary }]}>
                {formatCoins(MILESTONE_START.minCoins)}
              </Text>
            </View>
            {isAtStart && (
              <View
                style={[
                  styles.inlineStateChip,
                  {
                    backgroundColor: withAlpha(
                      MILESTONE_START.accentColor,
                      0.16,
                    ),
                    borderColor: withAlpha(MILESTONE_START.accentColor, 0.5),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.inlineStateChipText,
                    {
                      color: isDarkMode
                        ? Colors.PureWhite
                        : Colors.DarkBackground,
                    },
                  ]}
                >
                  Current
                </Text>
              </View>
            )}
          </View>
          </View>
        </View>

        {/* Compact trailhead marker on the road */}
        <View
          style={[
            styles.startTrailheadDisc,
            {
              left: startCoord.x - ResponsivePixels.size28,
              backgroundColor: isAtStart
                ? Colors.VoiceMichaelAccent
                : isDarkMode
                ? Colors.RoadAsphaltLight
                : Colors.SovereignCrestGold,
              borderBottomColor: isAtStart
                ? Colors.Amber700
                : Colors.SovereignWarmGold,
            },
          ]}
        >
          {isAtStart && (
            <View
              pointerEvents="none"
              accessible={false}
              style={styles.startAuraRing}
            />
          )}
          <Compass
            size={ResponsivePixels.size18}
            color={Colors.PureWhite}
            strokeWidth={2.4}
          />
        </View>
      </TouchableOpacity>

      {/* ── ROYAL SUMMIT BANNER ABOVE LEVEL 7 CROWN ── */}
      {summitTier && (
        <View
          accessible={false}
          pointerEvents="none"
          style={[
            styles.summitGateBanner,
            {
              top: summitCrownTop - ResponsivePixels.size34,
              alignSelf: 'center',
            },
          ]}
        >
          <Flag
            size={ResponsivePixels.size12}
            color={Colors.AccentYellow}
            strokeWidth={2.5}
          />
          <RegiusCoinIcon size={ResponsivePixels.size12} />
          <Text style={[styles.gateBannerText, { color: Colors.AccentYellow }]}>
            {summitTier.title.toUpperCase()} · {formatCoins(summitTier.minCoins)}
          </Text>
        </View>
      )}

      {/* ── 3D GAME LEVEL CHECKPOINTS & ALTERNATING CARDS (IN PROGRESSION ORDER) ── */}
      {tiers.map((tier, index) => {
        const isCurrent = tier.level === currentTier.level;
        const isUnlocked = currentTier.level >= tier.level;
        const isNext = nextTier?.level === tier.level;
        const coord = nodeCoords[index];
        const isLevel7 = tier.level === tiers.length;

        // Canonical milestone color identity preserved across locked, next, current, and earned states
        const canonicalAccent = tier.accentColor || Colors.MilestoneSlate;
        let discBg: string;
        let discBorderBottom: string;
        let discShadowColor: string;
        let cardBorderColor: string;
        let cardBottomBorderColor: string;

        if (isLevel7 && (isCurrent || isUnlocked)) {
          discBg = canonicalAccent;
          discBorderBottom = Colors.Amber800;
          discShadowColor = canonicalAccent;
          cardBorderColor = canonicalAccent;
          cardBottomBorderColor = Colors.Amber700;
        } else if (isCurrent || isUnlocked) {
          discBg = canonicalAccent;
          discBorderBottom = isDarkMode
            ? withAlpha(canonicalAccent, 0.65)
            : withAlpha(Colors.PureBlack, 0.28);
          discShadowColor = canonicalAccent;
          cardBorderColor = isCurrent
            ? canonicalAccent
            : isDarkMode
            ? withAlpha(Colors.PureWhite, 0.14)
            : Colors.RoadLabelLightBorder;
          cardBottomBorderColor = isCurrent
            ? withAlpha(canonicalAccent, 0.72)
            : isDarkMode
            ? Colors.RoadLabelDarkBevel
            : Colors.RoadLabelLightBevel;
        } else {
          discBg = isDarkMode
            ? Colors.RoadNodeLockedZigzagDarkBg
            : Colors.NeroBlack;
          discBorderBottom = withAlpha(canonicalAccent, isNext ? 0.85 : 0.5);
          discShadowColor = canonicalAccent;
          cardBorderColor = isNext
            ? withAlpha(canonicalAccent, 0.7)
            : isDarkMode
            ? withAlpha(Colors.PureWhite, 0.14)
            : Colors.RoadLabelLightBorder;
          cardBottomBorderColor = isDarkMode
            ? Colors.RoadLabelDarkBevel
            : Colors.RoadLabelLightBevel;
        }

        const isLeftAligned = coord.x < trackWidth * 0.45;
        const isCenterAligned =
          coord.x > trackWidth * 0.4 && coord.x < trackWidth * 0.6;

        const statusA11y = isCurrent
          ? 'Current rank'
          : isUnlocked
          ? 'Unlocked'
          : isNext
          ? 'Next goal'
          : 'Locked';

        const crownVisualState: Level7CrownVisualState = isUnlocked
          ? 'unlocked'
          : isNext
          ? 'next_goal'
          : 'locked';

        if (isLevel7) {
          const summitBadgeDisc = (
            <View
              style={[
                styles.discShadowWrap,
                styles.summitDiscShadowWrap,
                {
                  shadowColor: discShadowColor,
                  shadowOpacity: isUnlocked ? 0.55 : isNext ? 0.38 : 0.22,
                },
              ]}
            >
              <View
                style={[
                  styles.discBody,
                  isUnlocked && styles.summitDiscBorder,
                  isNext && !isUnlocked && styles.luminaryDiscBorder,
                  {
                    backgroundColor: discBg,
                    borderBottomColor: discBorderBottom,
                  },
                ]}
              >
                <View
                  pointerEvents="none"
                  accessible={false}
                  style={styles.discGlossHighlight}
                />
                <View style={styles.discCenterCol}>
                  <Crown
                    size={ResponsivePixels.size24}
                    color={isUnlocked ? Colors.PureWhite : canonicalAccent}
                    strokeWidth={2.4}
                  />
                </View>
              </View>
            </View>
          );

          return (
            <View
              key={tier.id}
              style={[
                styles.summitNodeWrapper,
                {
                  left: coord.x - CROWN_WIDTH / 2,
                  top: coord.y - CROWN_BADGE_CENTER_Y,
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  Vibration.vibrate(25);
                  onSelectTier(tier);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Level ${tier.level}, ${tier.title}, ${formatCoins(
                  tier.minCoins,
                )}, ${statusA11y}. Tap to inspect details`}
              >
                <Level7SummitCrown
                  state={crownVisualState}
                  isDarkMode={isDarkMode}
                >
                  {summitBadgeDisc}
                </Level7SummitCrown>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  Vibration.vibrate(20);
                  onSelectTier(tier);
                }}
                accessible={false}
                importantForAccessibility="no"
                style={[
                  styles.stageLabelCard,
                  styles.summitLabelCenterPos,
                  {
                    backgroundColor: isDarkMode
                      ? Colors.RoadLabelDarkBg
                      : Colors.PureWhite,
                    borderColor: cardBorderColor,
                    borderBottomColor: cardBottomBorderColor,
                  },
                ]}
              >
                <TooltipPointer
                  direction="top"
                  backgroundColor={
                    isDarkMode ? Colors.RoadLabelDarkBg : Colors.PureWhite
                  }
                  borderColor={cardBorderColor}
                />
                <CardWatermark
                  level={tier.level}
                  accentColor={canonicalAccent}
                  isDarkMode={isDarkMode}
                />
                <View style={styles.cardContentLayer}>
                <View style={styles.cardTopRow}>
                  <Text
                    style={[
                      styles.cardLevelLabel,
                      {
                        color:
                          canonicalAccent === Colors.Slate400 && !isDarkMode
                            ? Colors.Slate600
                            : canonicalAccent,
                      },
                    ]}
                  >
                    {formatLevelCode(tier.level)}
                  </Text>
                  {!isUnlocked ? (
                    <ThreeDStatusBadge
                      state="locked"
                      requiredCoins={tier.minCoins}
                      compact
                    />
                  ) : !isCurrent ? (
                    <CheckCircle2
                      size={ResponsivePixels.size14}
                      color={Colors.ToastSuccessAccent}
                      strokeWidth={2.4}
                    />
                  ) : null}
                </View>

                <Text
                  style={[styles.stageLabelTitle, { color: textPrimary }]}
                  numberOfLines={2}
                >
                  {tier.title}
                </Text>

                <View style={styles.cardBottomRow}>
                  <View style={styles.coinInlineRow}>
                    <RegiusCoinIcon size={ResponsivePixels.size11} />
                    <Text style={[styles.xpSubtext, { color: textSecondary }]}>
                      {formatCoins(tier.minCoins)}
                    </Text>
                  </View>
                  {(isCurrent || isNext) && (
                    <View
                      style={[
                        styles.inlineStateChip,
                        {
                          backgroundColor: withAlpha(canonicalAccent, 0.16),
                          borderColor: withAlpha(canonicalAccent, 0.55),
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.inlineStateChipText,
                          {
                            color: isDarkMode
                              ? Colors.PureWhite
                              : Colors.DarkBackground,
                          },
                        ]}
                      >
                        {isCurrent ? 'Current' : 'Next Goal'}
                      </Text>
                    </View>
                  )}
                </View>
                </View>
              </TouchableOpacity>
            </View>
          );
        }

        return (
          <View
            key={tier.id}
            style={[
              styles.nodeWrapper,
              {
                left: coord.x - ResponsivePixels.size29,
                top: coord.y - ResponsivePixels.size29,
              },
            ]}
          >
            {/* 3D Cylindrical Level Medallion */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                Vibration.vibrate(25);
                onSelectTier(tier);
              }}
              style={[
                styles.discShadowWrap,
                isLevel7 && styles.summitDiscShadowWrap,
                {
                  shadowColor: discShadowColor,
                  shadowOpacity: isLevel7
                    ? 0.55
                    : isCurrent
                    ? 0.48
                    : isUnlocked
                    ? 0.35
                    : 0.2,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Level ${tier.level}, ${tier.title}, ${formatCoins(
                tier.minCoins,
              )}, ${statusA11y}. Tap to inspect details`}
            >
              {(isCurrent || isLevel7) && (
                <View
                  pointerEvents="none"
                  accessible={false}
                  style={[
                    styles.currentAuraRing,
                    {
                      borderColor: withAlpha(canonicalAccent, 0.85),
                      backgroundColor: withAlpha(canonicalAccent, 0.16),
                    },
                  ]}
                />
              )}

              <View
                style={[
                  styles.discBody,
                  isLevel7 && styles.summitDiscBorder,
                  {
                    backgroundColor: discBg,
                    borderBottomColor: discBorderBottom,
                  },
                ]}
              >
                <View
                  pointerEvents="none"
                  accessible={false}
                  style={styles.discGlossHighlight}
                />
                <View style={styles.discCenterCol}>
                  {isLevel7 ? (
                    <Crown
                      size={ResponsivePixels.size24}
                      color={isUnlocked ? Colors.PureWhite : canonicalAccent}
                      strokeWidth={2.4}
                    />
                  ) : (
                    <MilestoneEmblem
                      level={tier.level}
                      size={ResponsivePixels.size22}
                      color={
                        isCurrent || isUnlocked
                          ? Colors.PureWhite
                          : canonicalAccent
                      }
                      strokeWidth={2.4}
                    />
                  )}
                </View>
              </View>
            </TouchableOpacity>

            {/* 3D Floating Rank Card */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                Vibration.vibrate(20);
                onSelectTier(tier);
              }}
              accessible={false}
              importantForAccessibility="no"
              style={[
                styles.stageLabelCard,
                {
                  backgroundColor: isDarkMode
                    ? Colors.RoadLabelDarkBg
                    : Colors.PureWhite,
                  borderColor: cardBorderColor,
                  borderBottomColor: cardBottomBorderColor,
                },
                isCenterAligned
                  ? styles.labelCenterPos
                  : isLeftAligned
                  ? styles.labelRightPos
                  : styles.labelLeftPos,
              ]}
            >
              {!isCenterAligned && (
                <TooltipPointer
                  direction={isLeftAligned ? 'left' : 'right'}
                  backgroundColor={
                    isDarkMode ? Colors.RoadLabelDarkBg : Colors.PureWhite
                  }
                  borderColor={cardBorderColor}
                />
              )}
              <CardWatermark
                level={tier.level}
                accentColor={canonicalAccent}
                isDarkMode={isDarkMode}
              />
              <View style={styles.cardContentLayer}>
              <View style={styles.cardTopRow}>
                <Text
                  style={[
                    styles.cardLevelLabel,
                    {
                      color:
                        canonicalAccent === Colors.Slate400 && !isDarkMode
                          ? Colors.Slate600
                          : canonicalAccent,
                    },
                  ]}
                >
                  {formatLevelCode(tier.level)}
                </Text>
                {!isUnlocked ? (
                  <ThreeDStatusBadge
                    state="locked"
                    requiredCoins={tier.minCoins}
                    compact
                  />
                ) : !isCurrent ? (
                  <CheckCircle2
                    size={ResponsivePixels.size14}
                    color={Colors.ToastSuccessAccent}
                    strokeWidth={2.4}
                  />
                ) : null}
              </View>

              <Text
                style={[styles.stageLabelTitle, { color: textPrimary }]}
                numberOfLines={2}
              >
                {tier.title}
              </Text>

              <View style={styles.cardBottomRow}>
                <View style={styles.coinInlineRow}>
                  <RegiusCoinIcon size={ResponsivePixels.size11} />
                  <Text style={[styles.xpSubtext, { color: textSecondary }]}>
                    {formatCoins(tier.minCoins)}
                  </Text>
                </View>
                {(isCurrent || isNext) && (
                  <View
                    style={[
                      styles.inlineStateChip,
                      {
                        backgroundColor: withAlpha(canonicalAccent, 0.16),
                        borderColor: withAlpha(canonicalAccent, 0.55),
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.inlineStateChipText,
                        {
                          color: isDarkMode
                            ? Colors.PureWhite
                            : Colors.DarkBackground,
                        },
                      ]}
                    >
                      {isCurrent ? 'Current' : 'Next Goal'}
                    </Text>
                  </View>
                )}
              </View>
              </View>
            </TouchableOpacity>
          </View>
        );
      })}

      {/* Single current-position indicator pointing to the user's active milestone */}
      {renderYouAreHereIndicator()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    position: 'relative',
    marginVertical: ResponsivePixels.size10,
  },
  startTrailheadRow: {
    position: 'absolute',
    height: ResponsivePixels.size44,
    justifyContent: 'center',
    zIndex: 3,
  },
  startCard: {
    position: 'absolute',
    left: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1.4,
    borderBottomWidth: 3,
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size10,
    width: ResponsivePixels.size164,
    alignItems: 'flex-start',
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.14,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  coinInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
  },
  startTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size18,
    marginBottom: ResponsivePixels.size6,
    textAlign: 'left',
  },
  startTrailheadDisc: {
    position: 'absolute',
    width: ResponsivePixels.size40,
    height: ResponsivePixels.size40,
    borderRadius: ResponsivePixels.size20,
    borderWidth: 2,
    borderTopColor: withAlpha(Colors.PureWhite, 0.85),
    borderLeftColor: withAlpha(Colors.PureWhite, 0.45),
    borderRightColor: withAlpha(Colors.PureWhite, 0.25),
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startAuraRing: {
    position: 'absolute',
    top: -ResponsivePixels.size6,
    left: -ResponsivePixels.size6,
    right: -ResponsivePixels.size6,
    bottom: -ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size26,
    borderWidth: 2,
    borderColor: withAlpha(Colors.VoiceMichaelAccent, 0.85),
    backgroundColor: withAlpha(Colors.VoiceMichaelAccent, 0.15),
  },
  summitGateBanner: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
    backgroundColor: withAlpha(Colors.AccentYellow, 0.16),
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size3_5,
    borderRadius: ResponsivePixels.size12,
    borderWidth: 1,
    borderColor: withAlpha(Colors.AccentYellow, 0.45),
    zIndex: 2,
  },
  gateBannerText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size9_5,
    letterSpacing: 0.6,
  },
  nodeWrapper: {
    position: 'absolute',
    width: ResponsivePixels.size58,
    height: ResponsivePixels.size58,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  summitNodeWrapper: {
    position: 'absolute',
    width: CROWN_WIDTH,
    height: CROWN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  summitLabelCenterPos: {
    top: CROWN_HEIGHT + ResponsivePixels.size12,
    alignSelf: 'center',
    width: ResponsivePixels.size162,
  },
  discShadowWrap: {
    width: ResponsivePixels.size58,
    height: ResponsivePixels.size58,
    borderRadius: ResponsivePixels.size29,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  summitDiscShadowWrap: {
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowRadius: 12,
      },
      android: {
        elevation: 9,
      },
    }),
  },
  currentAuraRing: {
    position: 'absolute',
    top: -ResponsivePixels.size7,
    left: -ResponsivePixels.size7,
    right: -ResponsivePixels.size7,
    bottom: -ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size36,
    borderWidth: 2.5,
    borderColor: withAlpha(Colors.VoiceMichaelAccent, 0.85),
    backgroundColor: withAlpha(Colors.VoiceMichaelAccent, 0.15),
  },
  luminaryAuraRing: {
    borderColor: withAlpha(Colors.SoftVioletAccent, 0.85),
    backgroundColor: withAlpha(Colors.VioletDeepAccent, 0.18),
  },
  summitAuraRing: {
    borderColor: withAlpha(Colors.ObsidianGold, 0.9),
    backgroundColor: withAlpha(Colors.ObsidianGoldAntique, 0.18),
  },
  discBody: {
    width: ResponsivePixels.size58,
    height: ResponsivePixels.size58,
    borderRadius: ResponsivePixels.size29,
    borderWidth: 2,
    borderTopColor: withAlpha(Colors.PureWhite, 0.85),
    borderLeftColor: withAlpha(Colors.PureWhite, 0.45),
    borderRightColor: withAlpha(Colors.PureWhite, 0.25),
    borderBottomWidth: 5.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  luminaryDiscBorder: {
    borderTopColor: Colors.AccentYellow,
    borderLeftColor: withAlpha(Colors.AccentYellow, 0.7),
    borderRightColor: withAlpha(Colors.AccentYellow, 0.5),
  },
  summitDiscBorder: {
    borderTopColor: Colors.ObsidianGold,
    borderLeftColor: withAlpha(Colors.ObsidianGold, 0.75),
    borderRightColor: withAlpha(Colors.ObsidianGold, 0.55),
  },
  discGlossHighlight: {
    position: 'absolute',
    top: 0,
    left: ResponsivePixels.size6,
    right: ResponsivePixels.size6,
    height: ResponsivePixels.size12,
    borderRadius: ResponsivePixels.size12,
    backgroundColor: withAlpha(Colors.PureWhite, 0.38),
  },
  discCenterCol: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  youAreHereTooltip: {
    position: 'absolute',
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size5,
    borderRadius: ResponsivePixels.size12,
    borderWidth: 1.4,
    borderBottomWidth: 2.8,
    zIndex: 6,
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.14,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  youAreHereContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
    zIndex: 2,
  },
  youAreHereDot: {
    width: ResponsivePixels.size6,
    height: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size3,
  },
  youAreHereText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size10,
    letterSpacing: 0.2,
  },
  watermarkClipWrap: {
    ...StyleSheet.absoluteFill,
    borderRadius: ResponsivePixels.size15,
    overflow: 'hidden',
    zIndex: 1,
  },
  watermarkIconPos: {
    position: 'absolute',
    top: -ResponsivePixels.size6,
    right: -ResponsivePixels.size6,
    transform: [{ rotate: '-10deg' }],
  },
  cardContentLayer: {
    width: '100%',
    zIndex: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: ResponsivePixels.size6,
    marginBottom: ResponsivePixels.size4,
  },
  cardLevelLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
    letterSpacing: 0.6,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: ResponsivePixels.size6,
  },
  inlineStateChip: {
    paddingHorizontal: ResponsivePixels.size7,
    paddingVertical: ResponsivePixels.size2,
    borderRadius: ResponsivePixels.size8,
    borderWidth: 1,
  },
  inlineStateChipText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size9,
  },
  tooltipPointer: {
    position: 'absolute',
    width: ResponsivePixels.size12,
    height: ResponsivePixels.size12,
    borderWidth: 1.4,
    transform: [{ rotate: '45deg' }],
    zIndex: 0,
  },
  tooltipPointerCompact: {
    width: ResponsivePixels.size9,
    height: ResponsivePixels.size9,
  },
  tooltipPointerLeft: {
    left: -ResponsivePixels.size6_5,
    top: ResponsivePixels.size22,
  },
  tooltipPointerLeftCompact: {
    left: -ResponsivePixels.size5,
    top: ResponsivePixels.size8,
  },
  tooltipPointerRight: {
    right: -ResponsivePixels.size6_5,
    top: ResponsivePixels.size22,
  },
  tooltipPointerRightCompact: {
    right: -ResponsivePixels.size5,
    top: ResponsivePixels.size8,
  },
  tooltipPointerTop: {
    top: -ResponsivePixels.size6_5,
    alignSelf: 'center',
  },
  tooltipPointerBottomCompact: {
    bottom: -ResponsivePixels.size5,
    alignSelf: 'center',
  },
  tooltipSeamMaskVertical: {
    position: 'absolute',
    top: ResponsivePixels.size16,
    width: ResponsivePixels.size10,
    height: ResponsivePixels.size24,
    zIndex: 1,
  },
  tooltipSeamMaskVerticalCompact: {
    position: 'absolute',
    top: ResponsivePixels.size3,
    width: ResponsivePixels.size8,
    height: ResponsivePixels.size18,
    zIndex: 1,
  },
  tooltipSeamMaskHorizontalCompact: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: ResponsivePixels.size18,
    height: ResponsivePixels.size8,
    zIndex: 1,
  },
  tooltipSeamMaskLeft: {
    left: 0,
  },
  tooltipSeamMaskRight: {
    right: 0,
  },
  tooltipSeamMaskTop: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: ResponsivePixels.size24,
    height: ResponsivePixels.size10,
    zIndex: 1,
  },
  tooltipSeamMaskBottom: {
    bottom: 0,
  },
  stageLabelCard: {
    position: 'absolute',
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1.4,
    borderBottomWidth: 3,
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size10,
    width: ResponsivePixels.size164,
    alignItems: 'flex-start',
    zIndex: 4,
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.14,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  labelRightPos: {
    left: ResponsivePixels.size68,
    top: -ResponsivePixels.size4,
  },
  labelLeftPos: {
    right: ResponsivePixels.size68,
    top: -ResponsivePixels.size4,
  },
  labelCenterPos: {
    top: ResponsivePixels.size68,
    left: -ResponsivePixels.size52,
    width: ResponsivePixels.size164,
  },
  stageLabelTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size13,
    lineHeight: ResponsivePixels.size18,
    marginBottom: ResponsivePixels.size6,
    textAlign: 'left',
  },
  xpSubtext: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10,
    textAlign: 'left',
  },
});
