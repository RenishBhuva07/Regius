import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BarChart3, ChevronRight, Pencil } from 'lucide-react-native';

import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { SubScreenHeader } from '../../Common/SubScreenHeader';
import { RegiusCoinIcon } from '../../Common/RegiusCoinIcon';
import { useScrollReactiveHeader } from '../../Common/useScrollReactiveHeader';
import { useMilestones } from '../../Context/MilestoneContext';
import { formatCoins } from '../../Services/Milestone/MilestoneService';
import { useReminders } from '../../Context/ReminderContext';
import { useTaskReminder } from '../../Context/TaskReminderContext';
import { Fonts } from '../../Theme/fonts';
import { useTheme } from '../../Theme/ThemeContext';
import { InsightsRangeKey } from '../../Utils/habitInsights';
import {
  EMPTY_PROFILE_DATA,
  loadProfileData,
  ProfileData,
} from '../../Utils/profileStorage';
import {
  buildActivityTotalsSummary,
  InsightsTabKey,
} from '../../Utils/regiusInsights';
import { RegiusInsightsContent } from '../Insights/Components/RegiusInsightsContent';
import { SettingsBackgroundSvg } from '../Settings/Components/SettingsBackgroundSvg';
import { ProfileAvatarHero } from './Components';

const { width: screenWidth } = Dimensions.get('window');

export const ProfileScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { isDarkMode, Colors: themeColors } = useTheme();
  const { tasks, habits, isTasksHydrated } = useTaskReminder();
  const { reminders, isRemindersHydrated } = useReminders();
  const {
    currentTier,
    nextTier,
    totalCoins,
    tierProgress,
    allTiers,
    isProgressLoaded,
    openMilestones,
  } = useMilestones();

  const [profile, setProfile] = useState<ProfileData>(EMPTY_PROFILE_DATA);
  const [activeTab, setActiveTab] = useState<InsightsTabKey>('overview');
  const [range, setRange] = useState<InsightsRangeKey>('all');
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const insightsSectionYRef = useRef(0);
  const { scrollY, isScrolled, handleScroll } = useScrollReactiveHeader();

  useFocusEffect(
    useCallback(() => {
      loadProfileData().then(setProfile);
    }, []),
  );

  const activityTotals = useMemo(
    () =>
      buildActivityTotalsSummary(tasks, reminders, habits, {
        isTasksHydrated,
        isRemindersHydrated,
      }),
    [tasks, reminders, habits, isTasksHydrated, isRemindersHydrated],
  );

  const totalLevels = allTiers.length;
  const isMaxLevel = currentTier.level >= totalLevels || !nextTier;
  const progressWidthPercent = isMaxLevel
    ? 100
    : Math.max(0, Math.min(100, Math.round(tierProgress * 100)));

  const handleJumpToInsightsTab = useCallback(
    (tab: Exclude<InsightsTabKey, 'overview'>) => {
      setActiveTab(tab);
      setRange('all');
      scrollViewRef.current?.scrollTo({
        y: Math.max(0, insightsSectionYRef.current - ResponsivePixels.size8),
        animated: true,
      });
    },
    [],
  );

  const bgMain =
    themeColors.Background ||
    (isDarkMode ? Colors.DarkBackground : Colors.CreamBackground);
  const cardBg =
    themeColors.CardBackground ||
    (isDarkMode ? Colors.DarkCardBackground : Colors.PureWhite);
  const textPrimary =
    themeColors.PrimaryText ||
    (isDarkMode ? Colors.PureWhite : Colors.PureBlack);
  const textSecondary =
    themeColors.SecondaryText ||
    (isDarkMode ? Colors.SteelMist : Colors.SubtitleGray);
  const borderLight =
    themeColors.BorderLight ||
    (isDarkMode ? Colors.CarbonSlate : Colors.RingBorder);

  return (
    <View style={[styles.container, { backgroundColor: bgMain }]}>
      <SettingsBackgroundSvg />

      <SubScreenHeader
        title="Profile & Account"
        subtitle="Identity & Progress"
        scrollY={scrollY}
        isScrolled={isScrolled}
        isAbsolute={false}
        backAccessibilityLabel="Go back"
        rightAction={isScrolledState => (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('EditProfileScreen')}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={[
              styles.headerEditBtn,
              {
                backgroundColor: isScrolledState
                  ? withAlpha(Colors.PureWhite, 0.16)
                  : isDarkMode
                  ? Colors.DarkElevatedNero
                  : Colors.PureWhite,
                borderColor: isScrolledState
                  ? withAlpha(Colors.PureWhite, 0.35)
                  : borderLight,
              },
            ]}
          >
            <Pencil
              size={ResponsivePixels.size16}
              color={
                isScrolledState
                  ? Colors.PureWhite
                  : isDarkMode
                  ? Colors.PureWhite
                  : Colors.RegiusInk
              }
              strokeWidth={2.2}
            />
          </TouchableOpacity>
        )}
      />

      <Animated.ScrollView
        ref={scrollViewRef as any}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + ResponsivePixels.size60 },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <ProfileAvatarHero
          name={profile.name}
          email={profile.email}
          bio={profile.bio}
          role={profile.role}
          photoUri={profile.photoUri}
          currentTier={currentTier}
          totalCoins={totalCoins}
          isMilestoneLoaded={isProgressLoaded}
          activityTotals={activityTotals}
          onPressEarnedBadge={() =>
            navigation.navigate('MilestoneDetailsScreen', {
              checkpointId: currentTier.id,
            })
          }
          onPressTasks={() => handleJumpToInsightsTab('tasks')}
          onPressReminders={() => handleJumpToInsightsTab('reminders')}
          onPressHabits={() => handleJumpToInsightsTab('habits')}
          onPressMilestones={openMilestones}
          screenWidth={screenWidth}
          insetsTop={insets.top}
          isDarkMode={isDarkMode}
        />

        {/* Compact Next-Goal Milestone Strip */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={openMilestones}
          style={styles.milestoneStrip}
          accessibilityRole="button"
            accessibilityLabel={
              isMaxLevel
                ? `${currentTier.title} reached, ${formatCoins(totalCoins)}. Open Milestones roadmap`
                : `Next goal: ${nextTier.title}, ${formatCoins(
                    Math.max(0, nextTier.minCoins - totalCoins),
                  )} to go. Open Milestones roadmap`
            }
          >
            <View style={styles.milestoneStripTop}>
              <Text style={[styles.nextGoalText, { color: textPrimary }]}>
                {isMaxLevel
                  ? `${currentTier.title} reached`
                  : `Next goal: ${nextTier.title}`}
              </Text>
            <View style={styles.nextGoalRight}>
              <RegiusCoinIcon size={ResponsivePixels.size13} />
              <Text style={[styles.nextGoalMeta, { color: textSecondary }]}>
                {isMaxLevel
                  ? `${formatCoins(totalCoins)} · Roadmap`
                  : `${formatCoins(
                      Math.max(0, nextTier.minCoins - totalCoins),
                    )} to go`}
              </Text>
              <ChevronRight
                size={ResponsivePixels.size14}
                color={textSecondary}
                strokeWidth={2.2}
              />
            </View>
          </View>
          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isDarkMode
                  ? withAlpha(Colors.PureWhite, 0.1)
                  : cardBg,
                borderColor: borderLight,
              },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${progressWidthPercent}%` },
              ]}
            />
          </View>
        </TouchableOpacity>

        {/* Inline Regius Insights Section */}
        <View
          style={styles.insightsSection}
          onLayout={e => {
            insightsSectionYRef.current = e.nativeEvent.layout.y;
          }}
        >
          <View style={styles.insightsHeader}>
            <BarChart3
              size={ResponsivePixels.size17}
              color={Colors.LavenderPurple}
              strokeWidth={2.3}
            />
            <Text style={[styles.insightsTitle, { color: textPrimary }]}>
              Regius Insights
            </Text>
          </View>

          <RegiusInsightsContent
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            range={range}
            onChangeRange={setRange}
            selectedHabitId={selectedHabitId}
            onChangeHabitId={setSelectedHabitId}
          />
        </View>
      </Animated.ScrollView>
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: ResponsivePixels.size12,
    gap: ResponsivePixels.size14,
  },
  headerEditBtn: {
    width: ResponsivePixels.size38,
    height: ResponsivePixels.size38,
    borderRadius: ResponsivePixels.size19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneStrip: {
    paddingHorizontal: ResponsivePixels.size14,
    gap: ResponsivePixels.size6,
  },
  milestoneStripTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ResponsivePixels.size8,
  },
  nextGoalText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
    flexShrink: 1,
  },
  nextGoalRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size2,
  },
  nextGoalMeta: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
  },
  progressTrack: {
    height: ResponsivePixels.size6,
    borderRadius: ResponsivePixels.size3,
    borderWidth: 0.5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: ResponsivePixels.size3,
    backgroundColor: Colors.LavenderPurple,
  },
  insightsSection: {
    paddingHorizontal: ResponsivePixels.size12,
    paddingTop: ResponsivePixels.size4,
    gap: ResponsivePixels.size12,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
    paddingHorizontal: ResponsivePixels.size2,
  },
  insightsTitle: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size16,
  },
});
