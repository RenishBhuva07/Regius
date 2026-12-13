import React, { useEffect, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertCircle,
  Bell,
  CalendarRange,
  CheckSquare,
  ChevronRight,
  Flame,
  Info,
  Sparkles,
} from 'lucide-react-native';

import { Colors, withAlpha } from '../../../Assets/StyleUtilities/Colors';
import ResponsivePixels from '../../../Assets/StyleUtilities/ResponsivePixels';
import { Badge } from '../../../Common/Badge';
import { EmptyStateView } from '../../../Common/EmptyStateView';
import { useReminders } from '../../../Context/ReminderContext';
import { useTaskReminder } from '../../../Context/TaskReminderContext';
import { Fonts } from '../../../Theme/fonts';
import { useAppTheme } from '../../../Theme/useAppTheme';
import {
  buildHabitInsightsReport,
  InsightsRangeKey,
} from '../../../Utils/habitInsights';
import {
  buildReminderInsightsReport,
  buildTaskInsightsReport,
  InsightsTabKey,
} from '../../../Utils/regiusInsights';
import HabitEmptyDoodleSvg from '../../Habits/Components/HabitEmptyDoodleSvg';
import { InsightsCalendarCard } from '../../Habits/Components/InsightsCalendarCard';
import { InsightsHistoryCard } from '../../Habits/Components/InsightsHistoryCard';
import { InsightsObservationsCard } from '../../Habits/Components/InsightsObservationsCard';
import { InsightsPersonalBestsCard } from '../../Habits/Components/InsightsPersonalBestsCard';
import { InsightsSummaryCard } from '../../Habits/Components/InsightsSummaryCard';
import { InsightsTrendChartCard } from '../../Habits/Components/InsightsTrendChartCard';
import {
  ModuleHistoryCard,
  ModuleHistoryRowItem,
} from './ModuleHistoryCard';
import { ModuleTrendChartCard } from './ModuleTrendChartCard';

export interface RegiusInsightsContentProps {
  activeTab: InsightsTabKey;
  onChangeTab: (tab: InsightsTabKey) => void;
  range: InsightsRangeKey;
  onChangeRange: (range: InsightsRangeKey) => void;
  selectedHabitId: string | null;
  onChangeHabitId: (habitId: string | null) => void;
  onSubtitleChange?: (subtitle: string) => void;
}

const TAB_OPTIONS: Array<{ key: InsightsTabKey; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'reminders', label: 'Reminders' },
  { key: 'habits', label: 'Habits' },
];

const RANGE_OPTIONS: Array<{ key: InsightsRangeKey; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: 'all', label: 'All' },
];

export const RegiusInsightsContent: React.FC<RegiusInsightsContentProps> = ({
  activeTab,
  onChangeTab,
  range,
  onChangeRange,
  selectedHabitId,
  onChangeHabitId,
  onSubtitleChange,
}) => {
  const { tasks, habits } = useTaskReminder();
  const { reminders } = useReminders();
  const { isDarkMode, cardBg, textPrimary, textSecondary, borderLight } =
    useAppTheme();

  useEffect(() => {
    if (selectedHabitId && !habits.some(h => h.id === selectedHabitId)) {
      onChangeHabitId(null);
    }
  }, [habits, selectedHabitId, onChangeHabitId]);

  const taskReport = useMemo(
    () =>
      activeTab === 'overview' || activeTab === 'tasks'
        ? buildTaskInsightsReport(tasks, range)
        : null,
    [activeTab, tasks, range],
  );

  const reminderReport = useMemo(
    () =>
      activeTab === 'overview' || activeTab === 'reminders'
        ? buildReminderInsightsReport(reminders, range)
        : null,
    [activeTab, reminders, range],
  );

  const habitReport = useMemo(
    () =>
      activeTab === 'overview' || activeTab === 'habits'
        ? buildHabitInsightsReport(habits, {
            selectedHabitId,
            range,
          })
        : null,
    [activeTab, habits, selectedHabitId, range],
  );

  useEffect(() => {
    if (!onSubtitleChange) return;
    if (activeTab === 'overview') onSubtitleChange('All Modules');
    else if (activeTab === 'tasks') onSubtitleChange('Tasks');
    else if (activeTab === 'reminders') onSubtitleChange('Reminders');
    else onSubtitleChange(habitReport?.scopeLabel || 'Habits');
  }, [activeTab, habitReport?.scopeLabel, onSubtitleChange]);

  const activeRangeText =
    activeTab === 'tasks'
      ? taskReport?.formattedRange ?? ''
      : activeTab === 'reminders'
      ? reminderReport?.formattedRange ?? ''
      : habitReport?.formattedRange ?? '';

  const taskHistoryItems: ModuleHistoryRowItem[] = useMemo(
    () =>
      (taskReport?.history || []).map(item => ({
        id: item.id,
        title: item.title,
        subtitle: `${item.formattedDate}${item.isRecurring ? ' · Recurring' : ''}`,
        badgeLabel:
          item.status === 'completed'
            ? 'Completed'
            : item.status === 'undated_completed'
            ? 'Undated'
            : item.status === 'overdue'
            ? 'Overdue'
            : 'Due',
        badgeVariant:
          item.status === 'completed' || item.status === 'undated_completed'
            ? 'green'
            : item.status === 'overdue'
            ? 'red'
            : 'yellow',
      })),
    [taskReport?.history],
  );

  const reminderHistoryItems: ModuleHistoryRowItem[] = useMemo(
    () =>
      (reminderReport?.history || []).map(item => ({
        id: item.id,
        title: item.title,
        subtitle: `${item.formattedDate}${item.snoozedActive ? ' · Snoozed' : ''}`,
        badgeLabel:
          item.status === 'completed'
            ? 'Completed'
            : item.status === 'overdue'
            ? 'Overdue'
            : 'Open',
        badgeVariant:
          item.status === 'completed'
            ? 'green'
            : item.status === 'overdue'
            ? 'red'
            : 'yellow',
      })),
    [reminderReport?.history],
  );

  return (
    <View style={styles.container}>
      {/* 4-Tab Module Switcher */}
      <View
        style={[
          styles.tabBar,
          { backgroundColor: cardBg, borderColor: borderLight },
        ]}
      >
        {TAB_OPTIONS.map(tab => {
          const isSelected = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.85}
              onPress={() => onChangeTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              style={[styles.tabBtn, isSelected && styles.tabBtnSelected]}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  { color: isSelected ? Colors.PureWhite : textSecondary },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Shared Date Range Control */}
      <View
        style={[
          styles.rangeCard,
          { backgroundColor: cardBg, borderColor: borderLight },
        ]}
      >
        <View style={styles.rangeButtonsRow}>
          {RANGE_OPTIONS.map(option => {
            const isSelected = range === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                activeOpacity={0.85}
                onPress={() => onChangeRange(option.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.rangeBtn,
                  isSelected && styles.rangeBtnSelected,
                  !isSelected && {
                    backgroundColor: isDarkMode
                      ? withAlpha(Colors.PureWhite, 0.04)
                      : Colors.CreamSurfaceAlt,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.rangeBtnText,
                    { color: isSelected ? Colors.PureWhite : textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.rangeDateRow}>
          <CalendarRange
            size={ResponsivePixels.size13}
            color={Colors.LavenderPurple}
            strokeWidth={2.2}
          />
          <Text style={[styles.rangeDateText, { color: textSecondary }]}>
            {activeRangeText}
          </Text>
        </View>
      </View>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && taskReport && reminderReport && habitReport && (
        <View style={styles.sectionsStack}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onChangeTab('tasks')}
            style={[
              styles.overviewCard,
              { backgroundColor: cardBg, borderColor: borderLight },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open Tasks insights"
          >
            <View style={styles.overviewTop}>
              <View style={styles.overviewTitleRow}>
                <CheckSquare
                  size={ResponsivePixels.size16}
                  color={Colors.WorkTextAccent}
                  strokeWidth={2.3}
                />
                <Text style={[styles.overviewTitle, { color: textPrimary }]}>
                  Tasks
                </Text>
              </View>
              <View style={styles.overviewRight}>
                <Badge
                  label={
                    taskReport.dueCompletionRate !== null
                      ? `${taskReport.dueCompletionRate}%`
                      : 'No due tasks'
                  }
                  variant={
                    taskReport.dueCompletionRate !== null ? 'yellow' : 'neutral'
                  }
                  size="sm"
                />
                <ChevronRight
                  size={ResponsivePixels.size15}
                  color={textSecondary}
                />
              </View>
            </View>
            <Text style={[styles.overviewMetric, { color: textPrimary }]}>
              {taskReport.dueCohortTotal > 0
                ? `${taskReport.dueCohortCompleted} of ${taskReport.dueCohortTotal} due tasks completed`
                : 'No due tasks in this period'}
            </Text>
            <Text style={[styles.overviewSub, { color: textSecondary }]}>
              {taskReport.completedInRange} dated completions ·{' '}
              {taskReport.overdueOpenCount} overdue
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onChangeTab('reminders')}
            style={[
              styles.overviewCard,
              { backgroundColor: cardBg, borderColor: borderLight },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open Reminders insights"
          >
            <View style={styles.overviewTop}>
              <View style={styles.overviewTitleRow}>
                <Bell
                  size={ResponsivePixels.size16}
                  color={Colors.LavenderPurple}
                  strokeWidth={2.3}
                />
                <Text style={[styles.overviewTitle, { color: textPrimary }]}>
                  Reminders
                </Text>
              </View>
              <View style={styles.overviewRight}>
                <Badge
                  label={
                    reminderReport.cohortCompletionRate !== null
                      ? `${reminderReport.cohortCompletionRate}%`
                      : 'No scheduled'
                  }
                  variant={
                    reminderReport.cohortCompletionRate !== null
                      ? 'purple'
                      : 'neutral'
                  }
                  size="sm"
                />
                <ChevronRight
                  size={ResponsivePixels.size15}
                  color={textSecondary}
                />
              </View>
            </View>
            <Text style={[styles.overviewMetric, { color: textPrimary }]}>
              {reminderReport.cohortTotal > 0
                ? `${reminderReport.cohortCompleted} of ${reminderReport.cohortTotal} scheduled reminders completed`
                : 'No scheduled reminders in this period'}
            </Text>
            <Text style={[styles.overviewSub, { color: textSecondary }]}>
              {reminderReport.openInRangeCount} open ·{' '}
              {reminderReport.overdueCount} overdue
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onChangeTab('habits')}
            style={[
              styles.overviewCard,
              { backgroundColor: cardBg, borderColor: borderLight },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open Habits insights"
          >
            <View style={styles.overviewTop}>
              <View style={styles.overviewTitleRow}>
                <Flame
                  size={ResponsivePixels.size16}
                  color={Colors.GreenGracious}
                  strokeWidth={2.3}
                />
                <Text style={[styles.overviewTitle, { color: textPrimary }]}>
                  Habits
                </Text>
              </View>
              <View style={styles.overviewRight}>
                <Badge
                  label={
                    habitReport.ratePercent !== null
                      ? `${habitReport.ratePercent}%`
                      : habitReport.coverageStatus === 'unavailable'
                      ? 'Unavailable'
                      : 'No scheduled'
                  }
                  variant={habitReport.ratePercent !== null ? 'green' : 'neutral'}
                  size="sm"
                />
                <ChevronRight
                  size={ResponsivePixels.size15}
                  color={textSecondary}
                />
              </View>
            </View>
            <Text style={[styles.overviewMetric, { color: textPrimary }]}>
              {habitReport.eligibleScheduled > 0
                ? `${habitReport.completedScheduled} of ${habitReport.eligibleScheduled} scheduled check-ins`
                : habitReport.coverageStatus === 'unavailable'
                ? 'Schedule coverage unavailable for legacy habits'
                : 'No scheduled check-ins in this period'}
            </Text>
            <Text style={[styles.overviewSub, { color: textSecondary }]}>
              {habitReport.pendingTodayCount > 0
                ? `${habitReport.pendingTodayCount} pending today · `
                : ''}
              {habitReport.personalBests.bestHabit
                ? `Best streak: ${habitReport.personalBests.bestHabit.bestRecordedStreak}d (${habitReport.personalBests.bestHabit.title})`
                : 'Weighted across scheduled occurrences'}
            </Text>
          </TouchableOpacity>

          <View
            style={[
              styles.noteCard,
              { backgroundColor: cardBg, borderColor: borderLight },
            ]}
          >
            <Info
              size={ResponsivePixels.size15}
              color={Colors.LavenderPurple}
              strokeWidth={2.2}
            />
            <Text style={[styles.noteText, { color: textSecondary }]}>
              Each module uses its own cohort definition: tasks by due date,
              reminders by scheduled date, and habits by verified schedule
              occurrences.
            </Text>
          </View>
        </View>
      )}

      {/* TASKS TAB */}
      {activeTab === 'tasks' && taskReport && (
        <View style={styles.sectionsStack}>
          <View
            style={[
              styles.moduleHeroCard,
              { backgroundColor: Colors.NeroBlack },
            ]}
          >
            <View style={styles.overviewTop}>
              <Badge label="Due-Date Cohort" variant="yellow" size="sm" />
              {taskReport.recurringCompletedInRange > 0 && (
                <Badge
                  label={`${taskReport.recurringCompletedInRange} recurring`}
                  variant="purple"
                  size="sm"
                />
              )}
            </View>
            <Text style={styles.heroBigRate}>
              {taskReport.dueCompletionRate !== null
                ? `${taskReport.dueCompletionRate}%`
                : '—'}
            </Text>
            <Text style={styles.heroCountText}>
              {taskReport.dueCohortTotal > 0
                ? `${taskReport.dueCohortCompleted} of ${taskReport.dueCohortTotal} due tasks completed`
                : 'No due tasks in this period'}
            </Text>
            <View style={styles.heroMetaRow}>
              <Text style={styles.heroMetaText}>
                On-time: {taskReport.onTimeCount} · Late: {taskReport.lateCount}
              </Text>
              {taskReport.undatedCompletedInRange > 0 && (
                <Text style={styles.heroMetaText}>
                  Undated completions: {taskReport.undatedCompletedInRange}{' '}
                  (excluded from due rate)
                </Text>
              )}
              {range === 'all' && taskReport.missingCompletionDateCount > 0 && (
                <Text style={styles.heroMetaText}>
                  {taskReport.savedCompletedTotal} saved completed total ·{' '}
                  {taskReport.missingCompletionDateCount} missing completion
                  date (excluded from dated chart)
                </Text>
              )}
            </View>
          </View>

          <ModuleTrendChartCard
            title="Task Completions"
            buckets={taskReport.trendBuckets}
            granularity={taskReport.trendGranularity}
            unitLabel="due tasks"
          />

          {taskReport.observations.length > 0 && (
            <View
              style={[
                styles.obsCard,
                { backgroundColor: cardBg, borderColor: borderLight },
              ]}
            >
              <View style={styles.overviewTitleRow}>
                <Sparkles
                  size={ResponsivePixels.size15}
                  color={Colors.LavenderPurple}
                  strokeWidth={2.2}
                />
                <Text style={[styles.overviewTitle, { color: textPrimary }]}>
                  Observations
                </Text>
              </View>
              {taskReport.observations.map((obs, idx) => (
                <Text
                  key={`t-obs-${idx}`}
                  style={[styles.obsText, { color: textSecondary }]}
                >
                  • {obs}
                </Text>
              ))}
            </View>
          )}

          <ModuleHistoryCard
            title="Task History"
            items={taskHistoryItems}
            emptyText="No task completions or due tasks in this period."
          />
        </View>
      )}

      {/* REMINDERS TAB */}
      {activeTab === 'reminders' && reminderReport && (
        <View style={styles.sectionsStack}>
          <View
            style={[
              styles.moduleHeroCard,
              { backgroundColor: Colors.NeroBlack },
            ]}
          >
            <View style={styles.overviewTop}>
              <Badge label="Scheduled Cohort" variant="purple" size="sm" />
              {reminderReport.overdueCount > 0 && (
                <Badge
                  label={`${reminderReport.overdueCount} overdue`}
                  variant="red"
                  size="sm"
                />
              )}
            </View>
            <Text style={styles.heroBigRate}>
              {reminderReport.cohortCompletionRate !== null
                ? `${reminderReport.cohortCompletionRate}%`
                : '—'}
            </Text>
            <Text style={styles.heroCountText}>
              {reminderReport.cohortTotal > 0
                ? `${reminderReport.cohortCompleted} of ${reminderReport.cohortTotal} scheduled reminders completed`
                : 'No scheduled reminders in this period'}
            </Text>
            <View style={styles.heroMetaRow}>
              <Text style={styles.heroMetaText}>
                Open: {reminderReport.openInRangeCount} · Active snooze:{' '}
                {reminderReport.snoozedActiveCount}
              </Text>
              {range === 'all' &&
                reminderReport.savedCompletedTotal >
                  reminderReport.completedInRange && (
                  <Text style={styles.heroMetaText}>
                    {reminderReport.savedCompletedTotal} saved completed total (
                    {reminderReport.savedCompletedTotal -
                      reminderReport.completedInRange}{' '}
                    outside dated history)
                  </Text>
                )}
            </View>
          </View>

          <View
            style={[
              styles.noteCard,
              { backgroundColor: cardBg, borderColor: borderLight },
            ]}
          >
            <AlertCircle
              size={ResponsivePixels.size15}
              color={Colors.CoolSilverSubtitle}
              strokeWidth={2.2}
            />
            <Text style={[styles.noteText, { color: textSecondary }]}>
              Reflects user-completed and currently open/snoozed reminders.
              Notification delivery receipts and past snooze events are not
              stored locally.
            </Text>
          </View>

          <ModuleTrendChartCard
            title="Reminder Completions"
            buckets={reminderReport.trendBuckets}
            granularity={reminderReport.trendGranularity}
            unitLabel="scheduled reminders"
          />

          {reminderReport.observations.length > 0 && (
            <View
              style={[
                styles.obsCard,
                { backgroundColor: cardBg, borderColor: borderLight },
              ]}
            >
              <View style={styles.overviewTitleRow}>
                <Sparkles
                  size={ResponsivePixels.size15}
                  color={Colors.LavenderPurple}
                  strokeWidth={2.2}
                />
                <Text style={[styles.overviewTitle, { color: textPrimary }]}>
                  Observations
                </Text>
              </View>
              {reminderReport.observations.map((obs, idx) => (
                <Text
                  key={`r-obs-${idx}`}
                  style={[styles.obsText, { color: textSecondary }]}
                >
                  • {obs}
                </Text>
              ))}
            </View>
          )}

          <ModuleHistoryCard
            title="Reminder History"
            items={reminderHistoryItems}
            emptyText="No reminders scheduled or completed in this period."
          />
        </View>
      )}

      {/* HABITS TAB */}
      {activeTab === 'habits' && habitReport && (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.habitSelectorRow}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onChangeHabitId(null)}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedHabitId === null }}
              style={[
                styles.habitPill,
                {
                  backgroundColor:
                    selectedHabitId === null ? Colors.NeroBlack : cardBg,
                  borderColor:
                    selectedHabitId === null ? Colors.NeroBlack : borderLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.habitPillText,
                  {
                    color:
                      selectedHabitId === null ? Colors.PureWhite : textPrimary,
                  },
                ]}
              >
                All Habits
              </Text>
            </TouchableOpacity>

            {habits.map(habit => {
              const isSelected = selectedHabitId === habit.id;
              return (
                <TouchableOpacity
                  key={habit.id}
                  activeOpacity={0.85}
                  onPress={() => onChangeHabitId(habit.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={[
                    styles.habitPill,
                    {
                      backgroundColor: isSelected ? Colors.NeroBlack : cardBg,
                      borderColor: isSelected ? Colors.NeroBlack : borderLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.habitDot,
                      { backgroundColor: habit.accentColor },
                    ]}
                  />
                  <Text
                    style={[
                      styles.habitPillText,
                      { color: isSelected ? Colors.PureWhite : textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {habit.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {habits.length === 0 ? (
            <EmptyStateView
              illustration={<HabitEmptyDoodleSvg />}
              title="No habits to analyze yet"
              subtitle="Add a habit in Today’s Rituals to start tracking consistency and streaks."
            />
          ) : (
            <View style={styles.sectionsStack}>
              <InsightsSummaryCard report={habitReport} />
              <InsightsCalendarCard calendarDays={habitReport.calendarDays} />
              <InsightsTrendChartCard
                buckets={habitReport.trendBuckets}
                granularity={habitReport.trendGranularity}
              />
              <InsightsPersonalBestsCard
                personalBests={habitReport.personalBests}
                isSingleHabit={habitReport.selectedHabitId !== null}
              />
              <InsightsObservationsCard
                observations={habitReport.observations}
              />
              <InsightsHistoryCard history={habitReport.history} />
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: ResponsivePixels.size12,
  },
  tabBar: {
    flexDirection: 'row',
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1,
    padding: ResponsivePixels.size4,
    gap: ResponsivePixels.size4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnSelected: {
    backgroundColor: Colors.NeroBlack,
  },
  tabBtnText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
  },
  rangeCard: {
    borderRadius: ResponsivePixels.size18,
    borderWidth: 1,
    padding: ResponsivePixels.size10,
    gap: ResponsivePixels.size8,
  },
  rangeButtonsRow: {
    flexDirection: 'row',
    gap: ResponsivePixels.size6,
  },
  rangeBtn: {
    flex: 1,
    paddingVertical: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeBtnSelected: {
    backgroundColor: Colors.LavenderPurple,
  },
  rangeBtnText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size11_5,
  },
  rangeDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ResponsivePixels.size6,
  },
  rangeDateText: {
    fontFamily: Fonts.poppins.medium,
    fontSize: ResponsivePixels.size11_5,
  },
  sectionsStack: {
    gap: ResponsivePixels.size14,
  },
  overviewCard: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1,
    padding: ResponsivePixels.size16,
    gap: ResponsivePixels.size6,
  },
  overviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ResponsivePixels.size8,
  },
  overviewTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size8,
  },
  overviewTitle: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size15,
  },
  overviewRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
  },
  overviewMetric: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size13_5,
    marginTop: ResponsivePixels.size4,
  },
  overviewSub: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: ResponsivePixels.size16,
    borderWidth: 1,
    padding: ResponsivePixels.size12,
    gap: ResponsivePixels.size8,
  },
  noteText: {
    flex: 1,
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    lineHeight: ResponsivePixels.size17,
  },
  moduleHeroCard: {
    borderRadius: ResponsivePixels.size22,
    borderWidth: ResponsivePixels.size3,
    borderColor: withAlpha(Colors.PureWhite, 0.85),
    padding: ResponsivePixels.size18,
    gap: ResponsivePixels.size8,
  },
  heroBigRate: {
    fontFamily: Fonts.ranade.bold,
    fontSize: ResponsivePixels.size36,
    lineHeight: ResponsivePixels.size42,
    color: Colors.PureWhite,
  },
  heroCountText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size14,
    color: Colors.PureWhite,
  },
  heroMetaRow: {
    gap: ResponsivePixels.size2,
  },
  heroMetaText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size11_5,
    color: Colors.CoolSilverSubtitle,
  },
  obsCard: {
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1,
    padding: ResponsivePixels.size14,
    gap: ResponsivePixels.size6,
  },
  obsText: {
    fontFamily: Fonts.poppins.regular,
    fontSize: ResponsivePixels.size12_5,
    lineHeight: ResponsivePixels.size18,
  },
  habitSelectorRow: {
    gap: ResponsivePixels.size8,
    paddingVertical: ResponsivePixels.size2,
  },
  habitPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ResponsivePixels.size6,
    paddingHorizontal: ResponsivePixels.size14,
    paddingVertical: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size20,
    borderWidth: 1,
    maxWidth: ResponsivePixels.size200,
  },
  habitDot: {
    width: ResponsivePixels.size8,
    height: ResponsivePixels.size8,
    borderRadius: ResponsivePixels.size4,
  },
  habitPillText: {
    fontFamily: Fonts.poppins.semiBold,
    fontSize: ResponsivePixels.size12,
  },
});
