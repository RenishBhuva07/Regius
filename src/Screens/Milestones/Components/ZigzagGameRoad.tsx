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
import { Crown, Lock, Check, Flag, Compass, Sparkles } from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import { Fonts } from '../../../Theme/fonts';
import {
  formatCoins,
  MILESTONE_START,
  MilestoneTier,
} from '../../../Services/Milestone/MilestoneService';
import { MilestoneBadgeState, ThreeDStatusBadge } from './ThreeDStatusBadge';
import {
  CROWN_BADGE_CENTER_Y,
  CROWN_HEIGHT,
  CROWN_WIDTH,
  Level7CrownVisualState,
  Level7SummitCrown,
} from './Level7SummitCrown';
import { RegiusCoinIcon } from '../../../Common/RegiusCoinIcon';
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
          <View style={styles.startCardTopRow}>
            <ThreeDStatusBadge state="start" />
            <View style={styles.coinInlineRow}>
              <RegiusCoinIcon size={ResponsivePixels.size11} />
              <Text style={[styles.startXpText, { color: textSecondary }]}>
                {formatCoins(MILESTONE_START.minCoins)}
              </Text>
            </View>
          </View>
          <Text style={[styles.startTitle, { color: textPrimary }]}>
            {MILESTONE_START.title}
          </Text>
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
            ROYAL SUMMIT · {formatCoins(summitTier.minCoins)}
          </Text>
        </View>
      )}

      {/* ── 3D GAME LEVEL CHECKPOINTS & ALTERNATING CARDS (IN PROGRESSION ORDER) ── */}
      {tiers.map((tier, index) => {
        const isCurrent = tier.level === currentTier.level;
        const isUnlocked = currentTier.level >= tier.level;
        const isNext = nextTier?.level === tier.level;
        const coord = nodeCoords[index];
        const isLevel5 = tier.level === 5;
        const isLevel6 = tier.level === 6;
        const isLevel7 = tier.level === tiers.length;

        const badgeState: MilestoneBadgeState = isCurrent
          ? 'current'
          : isUnlocked
          ? 'unlocked'
          : isNext
          ? 'next_goal'
          : 'locked';

        // Distinct rank treatments: Level 6 violet-and-gold, Level 7 strongest summit gold
        let discBg: string;
        let discBorderBottom: string;
        let discShadowColor: string;
        let cardBorderColor: string;
        let cardBottomBorderColor: string;

        if (isLevel7 && (isCurrent || isUnlocked)) {
          discBg = Colors.ObsidianGoldAntique;
          discBorderBottom = Colors.Amber800;
          discShadowColor = Colors.ObsidianGold;
          cardBorderColor = Colors.ObsidianGold;
          cardBottomBorderColor = Colors.Amber700;
        } else if (isLevel6 && (isCurrent || isUnlocked)) {
          discBg = Colors.VioletDeepAccent;
          discBorderBottom = Colors.DeepVioletShadow;
          discShadowColor = Colors.SoftVioletAccent;
          cardBorderColor = Colors.AccentYellow;
          cardBottomBorderColor = Colors.VioletDeepAccent;
        } else if (isCurrent) {
          discBg = Colors.VoiceMichaelAccent;
          discBorderBottom = Colors.Amber700;
          discShadowColor = Colors.VoiceMichaelAccent;
          cardBorderColor = Colors.AccentYellow;
          cardBottomBorderColor = Colors.HabitBurnishedAmber;
        } else if (isUnlocked) {
          discBg = tier.accentColor || Colors.ToastSuccessAccent;
          discBorderBottom = isLevel5 ? Colors.Amber700 : Colors.Emerald700;
          discShadowColor = tier.accentColor || Colors.ToastSuccessAccent;
          cardBorderColor = isDarkMode
            ? withAlpha(Colors.PureWhite, 0.14)
            : Colors.RoadLabelLightBorder;
          cardBottomBorderColor = isDarkMode
            ? Colors.RoadLabelDarkBevel
            : Colors.RoadLabelLightBevel;
        } else {
          discBg = isDarkMode
            ? Colors.RoadNodeLockedZigzagDarkBg
            : Colors.RoadNodeLockedZigzagLightBg;
          discBorderBottom = isDarkMode
            ? Colors.RoadDiscLockedZigzagDarkBevel
            : Colors.RoadDiscLockedZigzagLightBevel;
          discShadowColor = Colors.PureBlack;
          cardBorderColor = isLevel6
            ? withAlpha(Colors.SoftVioletAccent, 0.45)
            : isLevel7
            ? withAlpha(Colors.ObsidianGoldAntique, 0.5)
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
                {isUnlocked ? (
                  <View style={styles.discCenterCol}>
                    <Crown
                      size={ResponsivePixels.size20}
                      color={Colors.PureWhite}
                      strokeWidth={2.4}
                    />
                    <Text style={styles.discCurrentLevelText}>
                      LVL {tier.level}
                    </Text>
                    <View style={styles.floatingRightSignSeal}>
                      <Check
                        size={ResponsivePixels.size9}
                        color={Colors.PureWhite}
                        strokeWidth={3.5}
                      />
                    </View>
                  </View>
                ) : (
                  <View style={styles.discCenterCol}>
                    <Lock
                      size={ResponsivePixels.size17}
                      color={isNext ? Colors.AccentYellow : Colors.Slate400}
                      strokeWidth={2.4}
                    />
                    <Text
                      style={[
                        styles.discLockedText,
                        isNext && { color: Colors.AccentYellow },
                      ]}
                    >
                      LVL {tier.level}
                    </Text>
                  </View>
                )}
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
                <Text
                  style={[styles.stageLabelTitle, { color: textPrimary }]}
                  numberOfLines={2}
                >
                  {tier.title}
                </Text>

                <View style={styles.stageLabelBottomRow}>
                  <ThreeDStatusBadge
                    state={badgeState}
                    requiredCoins={tier.minCoins}
                  />
                </View>

                <View style={styles.coinInlineRow}>
                  <RegiusCoinIcon size={ResponsivePixels.size11} />
                  <Text style={[styles.xpSubtext, { color: textSecondary }]}>
                    Level {tier.level} · {formatCoins(tier.minCoins)}
                  </Text>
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
                    isLevel7 && styles.summitAuraRing,
                    isLevel6 && styles.luminaryAuraRing,
                  ]}
                />
              )}

              <View
                style={[
                  styles.discBody,
                  isLevel6 && styles.luminaryDiscBorder,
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

                {isCurrent || (isLevel5 && isUnlocked) || (isLevel7 && isUnlocked) ? (
                  <View style={styles.discCenterCol}>
                    <Crown
                      size={ResponsivePixels.size20}
                      color={Colors.PureWhite}
                      strokeWidth={2.4}
                    />
                    <Text style={styles.discCurrentLevelText}>
                      LVL {tier.level}
                    </Text>
                  </View>
                ) : isUnlocked ? (
                  <View style={styles.discCenterCol}>
                    {isLevel6 ? (
                      <Sparkles
                        size={ResponsivePixels.size18}
                        color={Colors.AccentYellow}
                        strokeWidth={2.4}
                      />
                    ) : (
                      <Text style={styles.discLevelNumber}>{tier.level}</Text>
                    )}
                    <View style={styles.floatingRightSignSeal}>
                      <Check
                        size={ResponsivePixels.size9}
                        color={Colors.PureWhite}
                        strokeWidth={3.5}
                      />
                    </View>
                  </View>
                ) : (
                  <View style={styles.discCenterCol}>
                    <Lock
                      size={ResponsivePixels.size17}
                      color={Colors.Slate400}
                      strokeWidth={2.4}
                    />
                    <Text style={styles.discLockedText}>LVL {tier.level}</Text>
                  </View>
                )}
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
              <Text
                style={[styles.stageLabelTitle, { color: textPrimary }]}
                numberOfLines={2}
              >
                {tier.title}
              </Text>

              <View style={styles.stageLabelBottomRow}>
                <ThreeDStatusBadge
                  state={badgeState}
                  requiredCoins={tier.minCoins}
                />
              </View>

              <View style={styles.coinInlineRow}>
                <RegiusCoinIcon size={ResponsivePixels.size11} />
                <Text style={[styles.xpSubtext, { color: textSecondary }]}>
                  Level {tier.level} · {formatCoins(tier.minCoins)}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        );
      })}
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
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1.2,
    borderBottomWidth: 2.8,
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size5_5,
    minWidth: ResponsivePixels.size136,
    maxWidth: ResponsivePixels.size168,
    ...Platform.select({
      ios: {
        shadowColor: Colors.PureBlack,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 5,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  startCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size6,
    marginBottom: ResponsivePixels.size2,
  },
  coinInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size4,
  },
  startXpText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size9,
  },
  startTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size12,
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
  discLevelNumber: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size22,
    color: Colors.PureWhite,
    textShadowColor: withAlpha(Colors.PureBlack, 0.35),
    textShadowOffset: { width: 0, height: ResponsivePixels.size1_5 },
    textShadowRadius: 2,
  },
  floatingRightSignSeal: {
    position: 'absolute',
    bottom: ResponsivePixels.size4,
    right: ResponsivePixels.size4,
    width: ResponsivePixels.size16,
    height: ResponsivePixels.size16,
    borderRadius: ResponsivePixels.size8,
    backgroundColor: Colors.Emerald700,
    borderWidth: 1.2,
    borderColor: Colors.PureWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discCurrentLevelText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size8_5,
    color: Colors.PureWhite,
    marginTop: ResponsivePixels.size1,
    letterSpacing: 0.5,
  },
  discLockedText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size9,
    color: Colors.Slate400,
    marginTop: ResponsivePixels.size1,
  },
  stageLabelCard: {
    position: 'absolute',
    borderRadius: ResponsivePixels.size14,
    borderWidth: 1.2,
    borderBottomWidth: 2.8,
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size6,
    minWidth: ResponsivePixels.size136,
    maxWidth: ResponsivePixels.size176,
    alignItems: 'center',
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
    left: ResponsivePixels.size66,
    top: ResponsivePixels.size4,
  },
  labelLeftPos: {
    right: ResponsivePixels.size66,
    top: ResponsivePixels.size4,
  },
  labelCenterPos: {
    top: ResponsivePixels.size68,
    left: -ResponsivePixels.size52,
    width: ResponsivePixels.size162,
  },
  stageLabelTitle: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size12,
    marginBottom: ResponsivePixels.size3,
    textAlign: 'center',
  },
  stageLabelBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ResponsivePixels.size2,
  },
  xpSubtext: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size8_5,
    textAlign: 'center',
  },
});
