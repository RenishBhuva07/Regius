import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { ArrowUpRight } from 'lucide-react-native';
import { Fonts } from '../../../Theme/fonts';
import Colors, {
  Colors as StaticColors,
  withAlpha,
} from '../../../Assets/StyleUtilities/Colors';
import { ProfileAvatar } from '../../../Common/ProfileAvatar';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import ProfileCardBackgroundSvg from './ProfileCardBackgroundSvg';
import {
  MILESTONE_START,
  MilestoneTier,
} from '../../../Services/Milestone/MilestoneService';
import { useSettingsTheme } from './types';
import { RegiusCopy } from '../../../Utils/regiusCopy';

interface ProfileCardProps {
  name: string;
  email: string;
  bio: string;
  role: string;
  photoUri?: string;
  selectedVoiceName: string;
  onEditPress: () => void;
  milestoneTier?: MilestoneTier;
  nextTier?: MilestoneTier | null;
  milestoneCoins?: number;
  milestoneProgress?: number;
  currentInTier?: number;
  requiredForTier?: number;
  tasksDoneCount?: number;
  habitsFollowedCount?: number;
  onMilestonePress?: () => void;
  isPremium?: boolean;
  onProPress?: () => void;
}

function resolveProfileMessage(
  tasksDoneCount: number,
  milestoneLevel: number,
  hasCustomName: boolean,
): string {
  if (milestoneLevel >= 2 && tasksDoneCount > 0) {
    return RegiusCopy.profile.recentAchievementGreeting;
  }
  if (tasksDoneCount > 0) {
    return RegiusCopy.profile.progressGreeting;
  }
  if (hasCustomName) {
    return RegiusCopy.profile.returningUserGreeting;
  }
  return RegiusCopy.profile.newUserGreeting;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  name,
  bio,
  photoUri,
  selectedVoiceName,
  onEditPress,
  milestoneTier,
  tasksDoneCount = 0,
}) => {
  const { accent } = useSettingsTheme();
  const { width, fontScale } = useWindowDimensions();
  const themeAccent = accent || StaticColors.LavenderPurple;

  const trimmedName = name?.trim() || '';
  const hasCustomName =
    trimmedName.length > 0 && trimmedName !== RegiusCopy.profile.fallbackName;
  const displayName = trimmedName || RegiusCopy.profile.fallbackName;

  const milestoneLevel = milestoneTier?.level ?? 0;
  const milestoneTitle = milestoneTier?.title || MILESTONE_START.title;
  const personalMessage = resolveProfileMessage(
    tasksDoneCount,
    milestoneLevel,
    hasCustomName,
  );

  const isCompactStats = width < 320 || fontScale >= 1.35;

  return (
    <View style={styles.cardShadowWrapper}>
      <View style={styles.card}>
        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={StyleSheet.absoluteFill}
        >
          <ProfileCardBackgroundSvg />
        </View>

        <View style={styles.cardContent}>
          {/* Top Profile Identity & View Action */}
          <View style={styles.profileCardTop}>
            <View style={styles.avatarRing}>
              <ProfileAvatar
                photoUri={photoUri}
                size={ResponsivePixels.size50}
              />
            </View>

            <View style={styles.profileDetails}>
              <Text style={styles.profileName} numberOfLines={2}>
                {displayName}
              </Text>
              <Text style={styles.personalMessage}>
                {personalMessage}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.viewProfileBtn}
              onPress={onEditPress}
              accessibilityRole="button"
              accessibilityLabel={RegiusCopy.profile.viewAccessibilityLabel}
              accessibilityHint={RegiusCopy.profile.viewAccessibilityHint}
            >
              <ArrowUpRight
                size={ResponsivePixels.size20}
                color={Colors.PureWhite}
                strokeWidth={2.2}
              />
            </TouchableOpacity>
          </View>

          {bio ? (
            <View style={styles.bioSnippet}>
              <Text style={styles.bioSnippetText} numberOfLines={2}>
                {bio}
              </Text>
            </View>
          ) : null}

          <View style={styles.topDivider} />

          {/* Equal-width 3-Column Statistics with shared label baseline */}
          <View
            style={[
              styles.profileMetricsRow,
              isCompactStats && styles.profileMetricsRowCompact,
            ]}
          >
            <View
              style={[
                styles.metricItem,
                isCompactStats && styles.metricItemCompact,
              ]}
              accessible={true}
              accessibilityLabel={`${RegiusCopy.profile.statTasksCompleted}: ${tasksDoneCount}`}
            >
              <View style={styles.metricValueWrap}>
                <Text style={styles.metricValue}>{tasksDoneCount}</Text>
              </View>
              <Text style={styles.metricLabel} numberOfLines={2}>
                {RegiusCopy.profile.statTasksCompleted}
              </Text>
            </View>

            {!isCompactStats && <View style={styles.metricDivider} />}

            <View
              style={[
                styles.metricItem,
                isCompactStats && styles.metricItemCompact,
              ]}
              accessible={true}
              accessibilityLabel={`Current Milestone: ${milestoneTitle}`}
            >
              <View style={styles.metricValueWrap}>
                <Text
                  style={[styles.metricValueText, { color: Colors.AccentYellow }]}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {milestoneTitle}
                </Text>
              </View>
              <Text style={styles.metricLabel} numberOfLines={2}>
                Current Milestone
              </Text>
            </View>

            {!isCompactStats && <View style={styles.metricDivider} />}

            <View
              style={[
                styles.metricItem,
                isCompactStats && styles.metricItemCompact,
              ]}
              accessible={true}
              accessibilityLabel={`${RegiusCopy.profile.statYourVoice}: ${selectedVoiceName}`}
            >
              <View style={styles.metricValueWrap}>
                <Text
                  style={[styles.metricValueText, { color: themeAccent }]}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {selectedVoiceName}
                </Text>
              </View>
              <Text style={styles.metricLabel} numberOfLines={2}>
                {RegiusCopy.profile.statYourVoice}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardShadowWrapper: {
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
    marginBottom: ResponsivePixels.size24,
  },
  card: {
    backgroundColor: Colors.NeroBlack,
    borderRadius: ResponsivePixels.size24,
    padding: ResponsivePixels.size14,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: withAlpha(Colors.PureWhite, 0.9),
  },
  cardContent: {
    position: 'relative',
    zIndex: 1,
  },
  profileCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size12,
  },
  avatarRing: {
    width: ResponsivePixels.size56,
    height: ResponsivePixels.size56,
    borderRadius: ResponsivePixels.size28,
    borderWidth: 2.5,
    borderColor: Colors.AccentYellow,
    backgroundColor: Colors.DarkProfileCardBg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  profileDetails: {
    flex: 1,
    justifyContent: 'center',
    gap: ResponsivePixels.size2,
  },
  profileName: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size18,
    lineHeight: ResponsivePixels.size22,
    color: Colors.PureWhite,
  },
  personalMessage: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
    lineHeight: ResponsivePixels.size17,
    color: withAlpha(Colors.PureWhite, 0.74),
  },
  viewProfileBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    backgroundColor: withAlpha(Colors.PureWhite, 0.12),
    borderWidth: 1,
    borderColor: withAlpha(Colors.PureWhite, 0.22),
    width: ResponsivePixels.size44,
    height: ResponsivePixels.size44,
    borderRadius: ResponsivePixels.size22,
    flexShrink: 0,
  },
  bioSnippet: {
    marginTop: ResponsivePixels.size12,
    paddingHorizontal: ResponsivePixels.size12,
    paddingVertical: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size12,
    backgroundColor: withAlpha(Colors.PureWhite, 0.06),
    borderWidth: 1,
    borderColor: withAlpha(Colors.PureWhite, 0.08),
  },
  bioSnippetText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12,
    lineHeight: ResponsivePixels.size17,
    color: withAlpha(Colors.PureWhite, 0.78),
  },
  topDivider: {
    height: 1,
    backgroundColor: withAlpha(Colors.PureWhite, 0.12),
    marginTop: ResponsivePixels.size14,
    marginBottom: ResponsivePixels.size12,
  },
  profileMetricsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  profileMetricsRowCompact: {
    flexDirection: 'column',
    gap: ResponsivePixels.size10,
  },
  metricItem: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: ResponsivePixels.size4,
    gap: ResponsivePixels.size4,
  },
  metricItemCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: ResponsivePixels.size8,
    paddingVertical: ResponsivePixels.size6,
    backgroundColor: withAlpha(Colors.PureWhite, 0.04),
    borderRadius: ResponsivePixels.size12,
  },
  metricValueWrap: {
    minHeight: ResponsivePixels.size30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricValue: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size18,
    lineHeight: ResponsivePixels.size22,
    color: Colors.PureWhite,
    textAlign: 'center',
  },
  metricValueText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
    lineHeight: ResponsivePixels.size18,
    textAlign: 'center',
  },
  metricLabel: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11,
    lineHeight: ResponsivePixels.size15,
    color: withAlpha(Colors.PureWhite, 0.64),
    textAlign: 'center',
  },
  metricDivider: {
    width: 1,
    alignSelf: 'stretch',
    marginVertical: ResponsivePixels.size4,
    backgroundColor: withAlpha(Colors.PureWhite, 0.12),
  },
});

export default ProfileCard;
