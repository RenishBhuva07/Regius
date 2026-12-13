import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Award,
  Bell,
  Check,
  CheckSquare,
  Compass,
  Crown,
  Flame,
  Sparkles,
} from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { ProfileAvatar } from '../../../Common/ProfileAvatar';
import { RegiusCoinIcon } from '../../../Common/RegiusCoinIcon';
import { Fonts } from '../../../Theme/fonts';
import {
  formatCoins,
  MilestoneTier,
} from '../../../Services/Milestone/MilestoneService';
import { ActivityTotalsSummary } from '../../../Utils/regiusInsights';
import { HeaderPatternSvg } from '../../Dashboard/Components/HeaderPatternSvg';
import {
  CROWN_HEIGHT,
  CROWN_WIDTH,
  Level7SummitCrown,
} from '../../Milestones/Components/Level7SummitCrown';

export interface ProfileAvatarHeroProps {
  name: string;
  email?: string;
  bio?: string;
  role?: string;
  photoUri?: string;
  currentTier: MilestoneTier;
  totalCoins: number;
  isMilestoneLoaded: boolean;
  activityTotals: ActivityTotalsSummary;
  onPressEarnedBadge: () => void;
  onPressTasks: () => void;
  onPressReminders: () => void;
  onPressHabits: () => void;
  onPressMilestones: () => void;
  screenWidth: number;
  insetsTop: number;
  isDarkMode: boolean;
}

const EarnedMilestoneArtwork: React.FC<{
  tier: MilestoneTier;
  isDarkMode: boolean;
}> = ({ tier, isDarkMode }) => {
  if (tier.level === 0) {
    return (
      <View style={styles.medallionStart}>
        <Compass
          size={ResponsivePixels.size16}
          color={Colors.PureWhite}
          strokeWidth={2.4}
        />
      </View>
    );
  }

  if (tier.level >= 7) {
    return (
      <View style={styles.crownMiniBox}>
        <View style={styles.crownScaleWrap}>
          <Level7SummitCrown state="unlocked" isDarkMode={isDarkMode}>
            <View style={styles.crownMiniDisc}>
              <Crown
                size={ResponsivePixels.size20}
                color={Colors.PureWhite}
                strokeWidth={2.4}
              />
            </View>
          </Level7SummitCrown>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.medallionUnlocked,
        { backgroundColor: tier.accentColor || Colors.AccentYellow },
      ]}
    >
      <Check
        size={ResponsivePixels.size14}
        color={Colors.PureWhite}
        strokeWidth={3}
      />
    </View>
  );
};

export const ProfileAvatarHero: React.FC<ProfileAvatarHeroProps> = React.memo(
  ({
    name,
    email,
    bio,
    role,
    photoUri,
    currentTier,
    totalCoins,
    isMilestoneLoaded,
    activityTotals,
    onPressEarnedBadge,
    onPressTasks,
    onPressReminders,
    onPressHabits,
    onPressMilestones,
    screenWidth,
    insetsTop,
    isDarkMode,
  }) => {
    const displayName = name.trim() || 'Your Profile';
    const levelLabel =
      currentTier.level === 0 ? 'Start' : `Level ${currentTier.level}`;

    const gridItems = [
      {
        key: 'tasks',
        value: activityTotals.tasks.isHydrated
          ? String(activityTotals.tasks.count)
          : '—',
        label: 'Tasks completed',
        accent: Colors.WorkTextAccent,
        Icon: CheckSquare,
        onPress: onPressTasks,
        a11y: `Tasks completed: ${
          activityTotals.tasks.isHydrated
            ? activityTotals.tasks.count
            : 'loading'
        }. Open Tasks insights`,
      },
      {
        key: 'reminders',
        value: activityTotals.reminders.isHydrated
          ? String(activityTotals.reminders.count)
          : '—',
        label: 'Reminders completed',
        accent: Colors.LavenderPurple,
        Icon: Bell,
        onPress: onPressReminders,
        a11y: `Reminders completed: ${
          activityTotals.reminders.isHydrated
            ? activityTotals.reminders.count
            : 'loading'
        }. Open Reminders insights`,
      },
      {
        key: 'habits',
        value: activityTotals.habits.isHydrated
          ? String(activityTotals.habits.count)
          : '—',
        label: 'Habit check-ins',
        accent: Colors.GreenGracious,
        Icon: Flame,
        onPress: onPressHabits,
        a11y: `Habit check-ins: ${
          activityTotals.habits.isHydrated
            ? activityTotals.habits.count
            : 'loading'
        }. Open Habits insights`,
      },
      {
        key: 'milestones',
        value: isMilestoneLoaded ? levelLabel : '—',
        label: 'Current level',
        accent: Colors.AccentYellow,
        Icon: Award,
        onPress: onPressMilestones,
        a11y: `Current level: ${
          isMilestoneLoaded ? `${levelLabel}, ${currentTier.title}` : 'loading'
        }. Open Milestones roadmap`,
      },
    ];

    return (
      <View style={styles.heroOuterWrapper}>
        <View style={styles.cardShadowWrapper}>
          <View style={styles.card}>
            <View style={styles.patternFade} pointerEvents="none">
              <HeaderPatternSvg width={screenWidth} insetsTop={insetsTop} />
            </View>

            <View style={styles.heroContent}>
              {/* Top Row: Identity Status + Earned Checkpoint Badge */}
              <View style={styles.heroTopRow}>
                <View style={styles.heroTopLeft}>
                  <View style={styles.heroStatusLeft}>
                    <Sparkles
                      size={ResponsivePixels.size13}
                      color={Colors.AccentYellow}
                      strokeWidth={2.4}
                    />
                    <Text style={styles.heroStatusLabel}>REGIUS IDENTITY</Text>
                  </View>
                  <Badge
                    label={formatCoins(totalCoins)}
                    variant={currentTier.badgeVariant}
                    size="sm"
                    icon={<RegiusCoinIcon size={ResponsivePixels.size12} />}
                  />
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={onPressEarnedBadge}
                  style={styles.earnedBadgeBtn}
                  accessibilityRole="button"
                  accessibilityLabel={`Earned milestone: ${levelLabel}, ${currentTier.title}. Open milestone details`}
                >
                  <EarnedMilestoneArtwork
                    tier={currentTier}
                    isDarkMode={isDarkMode}
                  />
                  <View style={styles.earnedBadgeTextWrap}>
                    <Text style={styles.earnedBadgeLevel}>{levelLabel}</Text>
                    <Text
                      style={styles.earnedBadgeTitle}
                      numberOfLines={2}
                    >
                      {currentTier.title}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Central Identity Area */}
              <View style={styles.identityCenter}>
                <View style={styles.avatarGlowHalo}>
                  <View style={styles.avatarRing}>
                    <ProfileAvatar
                      photoUri={photoUri}
                      size={ResponsivePixels.size66}
                    />
                  </View>
                </View>

                <Text style={styles.heroName} numberOfLines={2}>
                  {displayName}
                </Text>
                {email ? (
                  <Text style={styles.heroEmail} numberOfLines={1}>
                    {email}
                  </Text>
                ) : null}
                {role ? (
                  <Text style={styles.heroRole} numberOfLines={1}>
                    {role}
                  </Text>
                ) : null}
                {bio ? (
                  <Text style={styles.heroBio} numberOfLines={2}>
                    {bio}
                  </Text>
                ) : null}
              </View>

              {/* Integrated 2x2 Activity & Milestone Totals Grid */}
              <View style={styles.gridContainer}>
                {gridItems.map(cell => {
                  const IconComp = cell.Icon;
                  return (
                    <TouchableOpacity
                      key={cell.key}
                      activeOpacity={0.82}
                      onPress={cell.onPress}
                      style={styles.gridCell}
                      accessibilityRole="button"
                      accessibilityLabel={cell.a11y}
                    >
                      <View style={styles.gridCellTop}>
                        <View
                          style={[
                            styles.gridIconDot,
                            { backgroundColor: withAlpha(cell.accent, 0.18) },
                          ]}
                        >
                          <IconComp
                            size={ResponsivePixels.size14}
                            color={cell.accent}
                            strokeWidth={2.4}
                          />
                        </View>
                        <Text style={styles.gridValue}>{cell.value}</Text>
                      </View>
                      <Text style={styles.gridLabel}>{cell.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  heroOuterWrapper: {
    paddingHorizontal: ResponsivePixels.size10,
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
    borderWidth: ResponsivePixels.size4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
    overflow: 'hidden',
    position: 'relative',
  },
  patternFade: {
    ...StyleSheet.absoluteFill,
    opacity: 0.35,
  },
  heroContent: {
    padding: ResponsivePixels.size16,
    gap: ResponsivePixels.size14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size10,
  },
  heroTopLeft: {
    alignItems: 'flex-start',
    gap: ResponsivePixels.size6,
    flexShrink: 1,
  },
  heroStatusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
  },
  heroStatusLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size10_5,
    color: Colors.AccentYellow,
    letterSpacing: 1.1,
  },
  earnedBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    paddingHorizontal: ResponsivePixels.size10,
    paddingVertical: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size16,
    backgroundColor: withAlpha(Colors.PureWhite, 0.08),
    borderWidth: 1,
    borderColor: withAlpha(Colors.AccentYellow, 0.35),
    maxWidth: ResponsivePixels.size180,
  },
  earnedBadgeTextWrap: {
    flexShrink: 1,
  },
  earnedBadgeLevel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size10,
    color: Colors.AccentYellow,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  earnedBadgeTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size14,
    color: Colors.PureWhite,
  },
  medallionStart: {
    width: ResponsivePixels.size32,
    height: ResponsivePixels.size32,
    borderRadius: ResponsivePixels.size16,
    backgroundColor: Colors.MilestoneSlate,
    borderWidth: 1.5,
    borderColor: withAlpha(Colors.PureWhite, 0.45),
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionUnlocked: {
    width: ResponsivePixels.size32,
    height: ResponsivePixels.size32,
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1.5,
    borderColor: withAlpha(Colors.PureWhite, 0.65),
    alignItems: 'center',
    justifyContent: 'center',
  },
  crownMiniBox: {
    width: ResponsivePixels.size44,
    height: ResponsivePixels.size38,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  crownScaleWrap: {
    width: CROWN_WIDTH,
    height: CROWN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 0.34 }],
  },
  crownMiniDisc: {
    width: ResponsivePixels.size52,
    height: ResponsivePixels.size52,
    borderRadius: ResponsivePixels.size26,
    backgroundColor: Colors.ObsidianGoldAntique,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityCenter: {
    alignItems: 'center',
    gap: ResponsivePixels.size3,
  },
  avatarGlowHalo: {
    padding: ResponsivePixels.size3,
    borderRadius: ResponsivePixels.size44,
    backgroundColor: withAlpha(Colors.AccentYellow, 0.22),
    marginBottom: ResponsivePixels.size4,
  },
  avatarRing: {
    width: ResponsivePixels.size74,
    height: ResponsivePixels.size74,
    borderRadius: ResponsivePixels.size37,
    borderWidth: 2.5,
    borderColor: Colors.AccentYellow,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.NeroBlack,
    overflow: 'hidden',
  },
  heroName: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size21,
    lineHeight: ResponsivePixels.size26,
    color: Colors.PureWhite,
    textAlign: 'center',
  },
  heroEmail: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    color: Colors.CoolSilverSubtitle,
    textAlign: 'center',
  },
  heroRole: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.AccentYellow,
    textAlign: 'center',
  },
  heroBio: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size16,
    color: withAlpha(Colors.PureWhite, 0.78),
    textAlign: 'center',
    paddingHorizontal: ResponsivePixels.size10,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size8,
  },
  gridCell: {
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: ResponsivePixels.size130,
    borderRadius: ResponsivePixels.size16,
    backgroundColor: withAlpha(Colors.PureWhite, 0.06),
    borderWidth: 1,
    borderColor: withAlpha(Colors.PureWhite, 0.12),
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size11,
    gap: ResponsivePixels.size4,
  },
  gridCellTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
  },
  gridIconDot: {
    width: ResponsivePixels.size28,
    height: ResponsivePixels.size28,
    borderRadius: ResponsivePixels.size10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridValue: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size20,
    lineHeight: ResponsivePixels.size24,
    color: Colors.PureWhite,
  },
  gridLabel: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size15,
    color: Colors.CoolSilverSubtitle,
  },
});
