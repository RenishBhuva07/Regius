import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  AppState,
  AppStateStatus,
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  StatusBar,
  Platform,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Dimensions,
  DeviceEventEmitter,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sun, Calendar, Plus, BarChart3 } from 'lucide-react-native';
import {
  useNavigation,
  useFocusEffect,
} from '@react-navigation/native';
import Toast from 'react-native-toast-message';

import { Fonts } from '../../Theme/fonts';
import { Colors, withAlpha } from '../../Assets/StyleUtilities/Colors';
import { useTaskReminder } from '../../Context/TaskReminderContext';
import { useReminders } from '../../Context/ReminderContext';
import { useVoiceWakeWord } from '../../Context/VoiceWakeWordContext';
import DailyBriefingCard from './Components/DailyBriefingCard';
import DailyBalanceGrid from './Components/DailyBalanceGrid';
import TimelineItemCard, { TimelineItem } from './Components/TimelineItemCard';
import { FlowSectionSheet } from '../../Common/FlowSectionSheet';
import { HeaderActionButton } from '../../Common/HeaderActionButton';
import FlowSectionBackgroundSvg from './Components/FlowSectionBackgroundSvg';
import LegendaryDoodleSvg from './Components/LegendaryDoodleSvg';
import ResponsivePixels from '../../Assets/StyleUtilities/ResponsivePixels';
import { DailyQuoteFooter } from '../../Common/DailyQuoteFooter';
import { EmptyStateView } from '../../Common/EmptyStateView';
import DashboardEmptyDoodleSvg from './Components/DashboardEmptyDoodleSvg';
import { useAppTheme } from '../../Theme/useAppTheme';
import DashboardHeader, { HEADER_HEIGHT } from './Components/DashboardHeader';
import FlowFilterTabs, { FlowFilter } from './Components/FlowFilterTabs';
import {
  isTaskRelevantToday,
  parseTimeToMinutes,
  toLocalISODate,
} from '../../Utils/taskDateUtils';
import { isReminderRelevantToday } from '../../Utils/reminderDateUtils';
import { isHabitScheduledOnDate } from '../../Utils/habitUtils';

export const DashboardScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const {
    isDarkMode,
    bgMain,
    textPrimary,
    canvasTextPrimary,
    canvasTextSecondary,
    accentDeep,
  } = useAppTheme();
  const { tasks, toggleTask, habits, toggleHabit, openTaskModal, openHabitModal } =
    useTaskReminder();
  const { reminders, toggleReminder, openReminderModal } = useReminders();

  const {
    assistantName,
    openAssistant,
    triggerWakeWord,
    startWakeWordListening,
  } = useVoiceWakeWord();

  useFocusEffect(
    useCallback(() => {
      startWakeWordListening();
    }, [startWakeWordListening]),
  );

  const [activeFilter, setActiveFilter] = useState<FlowFilter>('all');

  // Scroll tracking for reactive header layer
  const scrollY = useRef(new Animated.Value(0)).current;
  const isScrolledRef = useRef(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Interpolate header visual styles based on scroll position (0 to 30px)
  const headerBgColor = scrollY.interpolate({
    inputRange: [0, 30],
    outputRange: [
      isDarkMode
        ? withAlpha(Colors.DarkBackground, 0)
        : withAlpha(Colors.PureWhite, 0),
      accentDeep,
    ],
    extrapolate: 'clamp',
  });

  const headerRadius = scrollY.interpolate({
    inputRange: [0, 30],
    outputRange: [0, ResponsivePixels.size24],
    extrapolate: 'clamp',
  });

  const headerShadowOpacity = scrollY.interpolate({
    inputRange: [0, 30],
    outputRange: [0, 0.32],
    extrapolate: 'clamp',
  });

  const headerElevation = scrollY.interpolate({
    inputRange: [0, 30],
    outputRange: [0, 8],
    extrapolate: 'clamp',
  });

  const headerPaddingBottom = scrollY.interpolate({
    inputRange: [0, 30],
    outputRange: [0, ResponsivePixels.size8],
    extrapolate: 'clamp',
  });

  const headerPatternOpacity = scrollY.interpolate({
    inputRange: [0, 25],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const { width: screenWidth } = Dimensions.get('window');

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetY = event?.nativeEvent?.contentOffset?.y ?? 0;
        if (offsetY > 15 && !isScrolledRef.current) {
          isScrolledRef.current = true;
          setIsScrolled(true);
        } else if (offsetY <= 15 && isScrolledRef.current) {
          isScrolledRef.current = false;
          setIsScrolled(false);
        }
      },
    },
  );

  // Track current local calendar day so midnight / resume updates Dashboard buckets
  const [todayISO, setTodayISO] = useState(() => toLocalISODate());

  const refreshTodayISO = useCallback(() => {
    const nextISO = toLocalISODate();
    setTodayISO(prev => (prev === nextISO ? prev : nextISO));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshTodayISO();
    }, [refreshTodayISO]),
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        refreshTodayISO();
      }
    });
    return () => sub.remove();
  }, [refreshTodayISO]);

  // Format today's date in natural sentence case
  const formattedDate = useMemo(() => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    };
    return new Date(`${todayISO}T12:00:00`).toLocaleDateString('en-US', options);
  }, [todayISO]);

  // Scope dashboard tasks and reminders to Today (due today + pending overdue + completed today)
  const todayTasks = useMemo(
    () => tasks.filter(t => isTaskRelevantToday(t, todayISO)),
    [tasks, todayISO],
  );
  const todayReminders = useMemo(
    () => reminders.filter(r => isReminderRelevantToday(r, todayISO)),
    [reminders, todayISO],
  );

  const todayHabits = useMemo(
    () =>
      habits.filter(
        h => isHabitScheduledOnDate(h.frequency, todayISO) || h.completed,
      ),
    [habits, todayISO],
  );

  // Compute real metrics from context data in standard sequence: Tasks, Reminders, Habits
  const completedTasksCount = useMemo(
    () => todayTasks.filter(t => t.done).length,
    [todayTasks],
  );
  const completedRemindersCount = useMemo(
    () => todayReminders.filter(r => r.done).length,
    [todayReminders],
  );
  const completedHabitsCount = useMemo(
    () => todayHabits.filter(h => h.completed).length,
    [todayHabits],
  );

  // Combine tasks, reminders, and habits into a single unified chronological timeline
  const unifiedTimeline = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = [];

    // 1. Tasks (Gold/Yellow theme matching Daily Balance)
    todayTasks.forEach(t => {
      items.push({
        id: `task-${t.id}`,
        originalId: t.id,
        type: 'task',
        time: t.time || '',
        timeMinutes: parseTimeToMinutes(t.dueTime ?? t.time),
        title: t.label,
        subtitle: t.note,
        category: 'Task',
        accentColor: Colors.AccentYellow,
        completed: t.done,
        isVoiceNudge: !!t.voiceNudge,
      });
    });

    // 2. Reminders (Green theme matching Daily Balance)
    todayReminders.forEach(r => {
      items.push({
        id: `reminder-${r.id}`,
        originalId: r.id,
        type: 'reminder',
        time: r.time || '12:00 PM',
        timeMinutes: parseTimeToMinutes(r.time || '12:00 PM'),
        title: r.title,
        subtitle: r.notes,
        category: r.category
          ? r.category.charAt(0).toUpperCase() + r.category.slice(1)
          : r.urgentAlarm
          ? 'Alert'
          : 'Reminder',
        accentColor: Colors.GreenGracious,
        completed: r.done,
        isVoiceNudge: !!r.voiceNudge,
      });
    });

    // 3. Habits (Lavender Purple theme matching Daily Balance)
    todayHabits.forEach(h => {
      items.push({
        id: `habit-${h.id}`,
        originalId: h.id,
        type: 'habit',
        time: h.timeOfDay || '08:00 AM',
        timeMinutes: parseTimeToMinutes(h.timeOfDay || '08:00 AM'),
        title: h.title,
        subtitle: `${h.frequency} • ${h.streak}d streak`,
        category: 'Habit',
        accentColor: Colors.LavenderPurple,
        completed: h.completed,
        streak: h.streak,
      });
    });

    // Stable chronological sort: scheduled items first by time, then alphabetical by title
    return items.sort((a, b) => {
      if (a.timeMinutes !== b.timeMinutes) {
        return a.timeMinutes - b.timeMinutes;
      }
      return a.title.localeCompare(b.title);
    });
  }, [todayTasks, reminders, habits]);

  // Filter without modifying order
  const filteredTimeline = useMemo(() => {
    return unifiedTimeline.filter(item => {
      if (activeFilter === 'tasks') return item.type === 'task';
      if (activeFilter === 'habits') return item.type === 'habit';
      if (activeFilter === 'reminders' || (activeFilter as string) === 'voice')
        return item.type === 'reminder';
      return true;
    });
  }, [unifiedTimeline, activeFilter]);

  // Scheduled vs Unscheduled partition
  const scheduledItems = useMemo(
    () => filteredTimeline.filter(i => i.timeMinutes < 9999),
    [filteredTimeline],
  );

  const unscheduledItems = useMemo(
    () => filteredTimeline.filter(i => i.timeMinutes >= 9999),
    [filteredTimeline],
  );

  // Handle Mark Complete toggle across data models
  const handleToggleComplete = useCallback(
    (item: TimelineItem) => {
      if (item.type === 'task') {
        toggleTask(item.originalId);
      } else if (item.type === 'habit') {
        toggleHabit(item.originalId);
      } else if (item.type === 'reminder') {
        toggleReminder(item.originalId);
      }

      if (item.completed) {
        Toast.show({
          type: 'success',
          text1: `${item.category} updated`,
          text2: 'Marked as incomplete.',
        });
      }
    },
    [toggleTask, toggleHabit, toggleReminder],
  );

  // Handle Card Tap — open detail screen for tasks, reminders, and habits; keep completion on dedicated checkbox
  const handlePressCard = useCallback(
    (item: TimelineItem) => {
      if (item.type === 'task') {
        navigation.navigate('TaskDetailsScreen', { taskId: item.originalId });
      } else if (item.type === 'reminder') {
        navigation.navigate('ReminderDetailsScreen', {
          reminderId: item.originalId,
        });
      } else if (item.type === 'habit') {
        navigation.navigate('HabitDetailsScreen', {
          habitId: item.originalId,
        });
      } else {
        handleToggleComplete(item);
      }
    },
    [navigation, handleToggleComplete],
  );

  return (
    <View style={[styles.safeArea, { backgroundColor: bgMain }]}>
      <StatusBar
        barStyle={
          isScrolled
            ? 'light-content'
            : isDarkMode
            ? 'light-content'
            : 'dark-content'
        }
        {...(Platform.OS === 'android'
          ? {
              backgroundColor: isScrolled ? accentDeep : bgMain,
              translucent: true,
            }
          : {})}
      />

      {/* Header */}
      <DashboardHeader
        isScrolled={isScrolled}
        insetsTop={insets.top}
        screenWidth={screenWidth}
        assistantName={assistantName}
        headerBgColor={headerBgColor}
        headerRadius={headerRadius}
        headerShadowOpacity={headerShadowOpacity}
        headerElevation={headerElevation}
        headerPaddingBottom={headerPaddingBottom}
        headerPatternOpacity={headerPatternOpacity}
        onOpenVoiceAssistant={openAssistant}
        onPressSettings={() => navigation.navigate('Settings')}
        onPressProfile={() => navigation.navigate('ProfileScreen')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + HEADER_HEIGHT + ResponsivePixels.size10,
            paddingBottom: 0,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Top sections with horizontal padding */}
        <View style={styles.topSectionWrapper}>
          {/* Contextual Screen Title */}
          <View style={styles.greetingSection}>
            <View style={styles.dateWeatherRow}>
              <Text style={[styles.dateText, { color: canvasTextSecondary }]}>
                {formattedDate}
              </Text>
              <View style={styles.ambientStatus}>
                <Sun
                  size={ResponsivePixels.size14}
                  color={isDarkMode ? Colors.AccentYellow : Colors.Grey}
                  strokeWidth={2.2}
                />
                <Text
                  style={[
                    styles.ambientStatusText,
                    { color: canvasTextSecondary },
                  ]}
                >
                  Calm & Focused
                </Text>
              </View>
            </View>

            <Text style={[styles.greetingText, { color: canvasTextPrimary }]}>
              Today’s Flow
            </Text>
          </View>

          {/* Voice briefing card */}
          <DailyBriefingCard
            taskCount={todayTasks.length}
            reminderCount={todayReminders.length}
            habitCount={todayHabits.length}
            assistantName={assistantName}
            onOpenVoiceAssistant={() => openAssistant()}
            onTriggerWakeWord={() => triggerWakeWord()}
          />

          {/* Daily balance grid */}
          <DailyBalanceGrid
            tasksCompleted={completedTasksCount}
            tasksTotal={todayTasks.length}
            remindersCompleted={completedRemindersCount}
            remindersTotal={todayReminders.length}
            habitsCompleted={completedHabitsCount}
            habitsTotal={todayHabits.length}
            onPressTasks={() => navigation.navigate('Tasks')}
            onPressReminders={() => navigation.navigate('Reminders')}
            onPressHabits={() => navigation.navigate('Habits')}
          />

          <View style={styles.insightsActionRow}>
            <Text style={[styles.insightsRowLabel, { color: canvasTextSecondary }]}>
              Daily Overview & History
            </Text>
            <HeaderActionButton
              label="Insights"
              icon={BarChart3}
              iconPosition="right"
              onPress={() =>
                navigation.navigate('RegiusInsightsScreen', {
                  initialTab: 'overview',
                  initialRange: '30d',
                })
              }
              accessibilityLabel="Open Regius Insights"
            />
          </View>
        </View>

        {/* Curated flow timeline - Full width and till bottom edge */}
        <FlowSectionSheet
          title="Today’s Flow"
          subtitle="Your day at a glance"
          backgroundSvg={<FlowSectionBackgroundSvg />}
          bottomPadding={insets.bottom + ResponsivePixels.size130}
          containerStyle={styles.flowSection}
        >
          {/* Filter pills */}
          <FlowFilterTabs
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
          />

          {/* Timeline list */}
          <View style={styles.timelineList}>
            <FlatList
              data={scheduledItems}
              keyExtractor={item => item.id}
              scrollEnabled={false}
              style={styles.timelineFlatList}
              contentContainerStyle={styles.timelineListContent}
              renderItem={({ item, index }) => (
                <TimelineItemCard
                  item={item}
                  isFirst={index === 0}
                  isLast={
                    index === scheduledItems.length - 1 &&
                    unscheduledItems.length === 0
                  }
                  onToggleComplete={handleToggleComplete}
                  onPressCard={handlePressCard}
                />
              )}
            />

            {/* Unscheduled items */}
            {unscheduledItems.length > 0 && (
              <View style={styles.unscheduledSection}>
                <View style={styles.unscheduledHeaderRow}>
                  <Calendar
                    size={ResponsivePixels.size14}
                    color={Colors.Grey}
                    style={{ marginRight: ResponsivePixels.size6 }}
                  />
                  <Text style={styles.unscheduledHeaderText}>
                    Unscheduled / Any Time
                  </Text>
                </View>
                <FlatList
                  data={unscheduledItems}
                  keyExtractor={item => item.id}
                  scrollEnabled={false}
                  style={styles.timelineFlatList}
                  contentContainerStyle={styles.timelineListContent}
                  renderItem={({ item, index }) => (
                    <TimelineItemCard
                      item={item}
                      isFirst={scheduledItems.length === 0 && index === 0}
                      isLast={index === unscheduledItems.length - 1}
                      onToggleComplete={handleToggleComplete}
                      onPressCard={handlePressCard}
                    />
                  )}
                />
              </View>
            )}

            {scheduledItems.length === 0 &&
              unscheduledItems.length === 0 &&
              (() => {
                const plusIcon = (
                  <Plus
                    size={ResponsivePixels.size15}
                    color={Colors.PureWhite}
                    strokeWidth={2.5}
                  />
                );

                if (activeFilter === 'tasks') {
                  return (
                    <EmptyStateView
                      illustration={<DashboardEmptyDoodleSvg />}
                      title="No tasks for today"
                      subtitle="Your task list for today is clear."
                      action={{
                        label: 'Add Task',
                        onPress: () => openTaskModal({ dueDate: todayISO }),
                        icon: plusIcon,
                      }}
                    />
                  );
                }

                if (activeFilter === 'reminders') {
                  return (
                    <EmptyStateView
                      illustration={<DashboardEmptyDoodleSvg />}
                      title="No reminders for today"
                      subtitle="No alerts scheduled for today."
                      action={{
                        label: 'Add Reminder',
                        onPress: () =>
                          openReminderModal({ scheduledDate: todayISO }),
                        icon: plusIcon,
                      }}
                    />
                  );
                }

                if (activeFilter === 'habits') {
                  return (
                    <EmptyStateView
                      illustration={<DashboardEmptyDoodleSvg />}
                      title="No habits for today"
                      subtitle="No daily rituals scheduled for today."
                      action={{
                        label: 'Add Habit',
                        onPress: openHabitModal,
                        icon: plusIcon,
                      }}
                    />
                  );
                }

                return (
                  <EmptyStateView
                    illustration={<DashboardEmptyDoodleSvg />}
                    title="A little room to breathe"
                    subtitle="Nothing on your list today. Add something if you’d like."
                    action={{
                      label: 'Quick Add',
                      onPress: () =>
                        DeviceEventEmitter.emit('OPEN_QUICK_ADD_SHEET'),
                      icon: plusIcon,
                    }}
                  />
                );
              })()}
          </View>

          {/* Footer brand watermark */}
          <DailyQuoteFooter
            screen="dashboard"
            doodle={<LegendaryDoodleSvg />}
          />
        </FlowSectionSheet>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.PureWhite,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 0,
  },
  topSectionWrapper: {
    paddingHorizontal: ResponsivePixels.size10,
  },
  greetingSection: {
    marginBottom: ResponsivePixels.size10,
  },
  dateWeatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ResponsivePixels.size4,
  },
  ambientStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size5,
  },
  ambientStatusText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.Grey,
  },
  dateText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
    color: Colors.Grey,
    letterSpacing: -0.1,
  },
  greetingText: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size27,
    color: Colors.RegiusInk,
    letterSpacing: -0.5,
  },
  insightsActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: ResponsivePixels.size16,
    paddingTop: ResponsivePixels.size12,
  },
  insightsRowLabel: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12_5,
  },
  flowSection: {
    backgroundColor: Colors.SoftCream,
    borderTopLeftRadius: ResponsivePixels.size32,
    borderTopRightRadius: ResponsivePixels.size32,
    borderWidth: 1.5,
    borderTopColor: Colors.WarmNavBevelTop,
    borderLeftColor: Colors.WarmNavBevelSide,
    borderRightColor: Colors.WarmNavBevelSide,
    borderBottomWidth: 0,
    paddingHorizontal: ResponsivePixels.size8,
    paddingTop: ResponsivePixels.size40,
    marginTop: ResponsivePixels.size26,
    flex: 1,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: Colors.RegiusInk,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  flowSectionBgWrapper: {
    ...StyleSheet.absoluteFill,
    borderTopLeftRadius: ResponsivePixels.size32,
    borderTopRightRadius: ResponsivePixels.size32,
    overflow: 'hidden',
  },
  flowHeaderBadge: {
    position: 'absolute',
    top: -ResponsivePixels.size24,
    alignSelf: 'center',
    backgroundColor: Colors.NeroBlack,
    paddingHorizontal: ResponsivePixels.size20,
    paddingVertical: ResponsivePixels.size7,
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1,
    borderTopColor: withAlpha(Colors.PureWhite, 0.3),
    borderLeftColor: withAlpha(Colors.PureWhite, 0.12),
    borderRightColor: withAlpha(Colors.PureWhite, 0.12),
    borderBottomColor: withAlpha(Colors.PureWhite, 0.08),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.PureBlack,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 20,
    overflow: 'hidden',
  },
  flowTitle: {
    fontFamily: Fonts.poppins.bold,
    fontSize: ResponsivePixels.size14_5,
    color: Colors.PureWhite,
    letterSpacing: -0.1,
    textAlign: 'center',
  },
  flowSubtitle: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size10_5,
    color: Colors.CoolSilverSubtitle,
    marginTop: ResponsivePixels.size1,
    textAlign: 'center',
  },
  timelineList: {
    position: 'relative',
    overflow: 'visible',
  },
  timelineFlatList: {
    overflow: 'visible',
  },
  timelineListContent: {
    paddingBottom: ResponsivePixels.size16,
    overflow: 'visible',
  },
  unscheduledSection: {
    marginTop: ResponsivePixels.size12,
  },
  unscheduledHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: ResponsivePixels.size8,
    paddingLeft: ResponsivePixels.size4,
    marginBottom: ResponsivePixels.size4,
  },
  unscheduledHeaderText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size12,
    color: Colors.Grey,
  },
});

export default DashboardScreen;
