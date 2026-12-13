import { Task } from '../Context/TaskReminderContext';
import { Reminder } from '../Services/Reminders/types';
import {
  addDaysToISO,
  parseLocalISODate,
  resolveTaskDueDate,
  toLocalISODate,
} from './taskDateUtils';
import { isReminderOverdue } from './reminderDateUtils';
import {
  enumerateDatesInclusive,
  formatFullDateISO,
  formatRangeLabel,
  formatShortDateISO,
  InsightsRangeKey,
  resolveHabitScheduleOnDate,
} from './habitInsights';
import { HabitRecordShape, normalizeCompletedDates } from './habitUtils';

export type InsightsTabKey = 'overview' | 'tasks' | 'reminders' | 'habits';

export interface ActivityTotalItem {
  count: number;
  unit: 'completed' | 'check-ins';
  isHydrated: boolean;
}

export interface ActivityTotalsSummary {
  tasks: ActivityTotalItem;
  reminders: ActivityTotalItem;
  habits: ActivityTotalItem & { habitCount: number };
}

export interface TodayModuleSnapshot {
  completed: number;
  total: number;
  overdueCount: number;
  scopeLabel: string;
  emptyLabel: string | null;
}

export interface TodayActivitySummary {
  todayISO: string;
  tasks: TodayModuleSnapshot;
  reminders: TodayModuleSnapshot;
  habits: TodayModuleSnapshot;
}

export interface ModuleTrendBucket {
  id: string;
  label: string;
  rangeLabel: string;
  startISO: string;
  endISO: string;
  count: number;
  cohortTotal: number;
  ratePercent: number | null;
}

export interface TaskInsightsHistoryItem {
  id: string;
  title: string;
  dateISO: string;
  formattedDate: string;
  status: 'completed' | 'undated_completed' | 'overdue' | 'due';
  dueDate: string | null;
  isRecurring: boolean;
}

export interface TaskInsightsReport {
  range: InsightsRangeKey;
  startISO: string;
  endISO: string;
  formattedRange: string;
  savedCompletedTotal: number;
  completedInRange: number;
  undatedCompletedInRange: number;
  missingCompletionDateCount: number;
  recurringCompletedInRange: number;
  dueCohortTotal: number;
  dueCohortCompleted: number;
  dueCompletionRate: number | null;
  onTimeCount: number;
  lateCount: number;
  openInRangeCount: number;
  overdueOpenCount: number;
  trendGranularity: 'day' | 'week' | 'month';
  trendBuckets: ModuleTrendBucket[];
  observations: string[];
  history: TaskInsightsHistoryItem[];
}

export interface ReminderInsightsHistoryItem {
  id: string;
  title: string;
  dateISO: string;
  formattedDate: string;
  status: 'completed' | 'overdue' | 'open';
  snoozedActive: boolean;
}

export interface ReminderInsightsReport {
  range: InsightsRangeKey;
  startISO: string;
  endISO: string;
  formattedRange: string;
  savedCompletedTotal: number;
  completedInRange: number;
  cohortTotal: number;
  cohortCompleted: number;
  cohortCompletionRate: number | null;
  openInRangeCount: number;
  overdueCount: number;
  snoozedActiveCount: number;
  trendGranularity: 'day' | 'week' | 'month';
  trendBuckets: ModuleTrendBucket[];
  observations: string[];
  history: ReminderInsightsHistoryItem[];
}

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const DAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function parseISOToLocalDate(iso?: string | null): string | null {
  if (!iso) return null;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  return toLocalISODate(dt);
}

export function resolveModuleRangeBounds(
  range: InsightsRangeKey,
  candidateDates: string[],
  todayISO: string = toLocalISODate(),
): { startISO: string; endISO: string } {
  if (range === 'today') return { startISO: todayISO, endISO: todayISO };
  if (range === '7d') {
    return { startISO: addDaysToISO(todayISO, -6), endISO: todayISO };
  }
  if (range === '30d') {
    return { startISO: addDaysToISO(todayISO, -29), endISO: todayISO };
  }
  if (range === '90d') {
    return { startISO: addDaysToISO(todayISO, -89), endISO: todayISO };
  }

  const valid = candidateDates.filter(d => d && d <= todayISO).sort();
  if (valid.length === 0) return { startISO: todayISO, endISO: todayISO };
  return { startISO: valid[0], endISO: todayISO };
}

function buildModuleTrendBuckets(
  range: InsightsRangeKey,
  startISO: string,
  endISO: string,
  countsByDate: Map<string, { count: number; cohortTotal: number }>,
): { granularity: 'day' | 'week' | 'month'; buckets: ModuleTrendBucket[] } {
  const dates = enumerateDatesInclusive(startISO, endISO);
  if (dates.length === 0) return { granularity: 'day', buckets: [] };

  if (range === 'today' || range === '7d') {
    const buckets: ModuleTrendBucket[] = dates.map(dateISO => {
      const parsed = parseLocalISODate(dateISO);
      const entry = countsByDate.get(dateISO) || { count: 0, cohortTotal: 0 };
      return {
        id: dateISO,
        label: parsed ? DAY_SHORT[parsed.getDay()] : '·',
        rangeLabel: formatShortDateISO(dateISO),
        startISO: dateISO,
        endISO: dateISO,
        count: entry.count,
        cohortTotal: entry.cohortTotal,
        ratePercent:
          entry.cohortTotal > 0
            ? Math.round((entry.count / entry.cohortTotal) * 100)
            : null,
      };
    });
    return { granularity: 'day', buckets };
  }

  const useMonthly = range === 'all' && dates.length > 120;
  if (useMonthly) {
    const byMonth = new Map<string, string[]>();
    for (const d of dates) {
      const key = d.slice(0, 7);
      const list = byMonth.get(key) || [];
      list.push(d);
      byMonth.set(key, list);
    }
    const buckets: ModuleTrendBucket[] = Array.from(byMonth.entries()).map(
      ([monthKey, monthDates]) => {
        const bStart = monthDates[0];
        const bEnd = monthDates[monthDates.length - 1];
        const parsed = parseLocalISODate(bStart);
        let count = 0;
        let cohortTotal = 0;
        for (const d of monthDates) {
          const entry = countsByDate.get(d);
          if (entry) {
            count += entry.count;
            cohortTotal += entry.cohortTotal;
          }
        }
        return {
          id: monthKey,
          label: parsed ? MONTH_SHORT[parsed.getMonth()] : monthKey,
          rangeLabel: `${formatShortDateISO(bStart)} – ${formatShortDateISO(bEnd)}`,
          startISO: bStart,
          endISO: bEnd,
          count,
          cohortTotal,
          ratePercent:
            cohortTotal > 0 ? Math.round((count / cohortTotal) * 100) : null,
        };
      },
    );
    return { granularity: 'month', buckets };
  }

  const byWeek = new Map<string, string[]>();
  for (const d of dates) {
    const parsed = parseLocalISODate(d);
    const jsDay = parsed ? parsed.getDay() : 1;
    const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
    const mondayISO = addDaysToISO(d, mondayOffset);
    const list = byWeek.get(mondayISO) || [];
    list.push(d);
    byWeek.set(mondayISO, list);
  }

  const buckets: ModuleTrendBucket[] = Array.from(byWeek.entries()).map(
    ([mondayISO, weekDates]) => {
      const bStart = weekDates[0];
      const bEnd = weekDates[weekDates.length - 1];
      let count = 0;
      let cohortTotal = 0;
      for (const d of weekDates) {
        const entry = countsByDate.get(d);
        if (entry) {
          count += entry.count;
          cohortTotal += entry.cohortTotal;
        }
      }
      return {
        id: mondayISO,
        label: formatShortDateISO(bStart),
        rangeLabel: `${formatShortDateISO(bStart)} – ${formatShortDateISO(bEnd)}`,
        startISO: bStart,
        endISO: bEnd,
        count,
        cohortTotal,
        ratePercent:
          cohortTotal > 0 ? Math.round((count / cohortTotal) * 100) : null,
      };
    },
  );

  return { granularity: 'week', buckets };
}

export function buildActivityTotalsSummary(
  tasks: Task[],
  reminders: Reminder[],
  habits: HabitRecordShape[],
  hydration: {
    isTasksHydrated?: boolean;
    isRemindersHydrated?: boolean;
  } = {},
): ActivityTotalsSummary {
  const isTasksHydrated = hydration.isTasksHydrated ?? true;
  const isRemindersHydrated = hydration.isRemindersHydrated ?? true;

  let tasksCompleted = 0;
  for (const t of tasks) {
    if (t.done) tasksCompleted += 1;
  }

  let remindersCompleted = 0;
  for (const r of reminders) {
    if (r.done && r.status !== 'dismissed') remindersCompleted += 1;
  }

  let habitCheckIns = 0;
  for (const h of habits) {
    habitCheckIns += normalizeCompletedDates(h.completedDates).length;
  }

  return {
    tasks: {
      count: tasksCompleted,
      unit: 'completed',
      isHydrated: isTasksHydrated,
    },
    reminders: {
      count: remindersCompleted,
      unit: 'completed',
      isHydrated: isRemindersHydrated,
    },
    habits: {
      count: habitCheckIns,
      unit: 'check-ins',
      isHydrated: isTasksHydrated,
      habitCount: habits.length,
    },
  };
}

export function buildTodayActivitySummary(
  tasks: Task[],
  reminders: Reminder[],
  habits: HabitRecordShape[],
  todayISO: string = toLocalISODate(),
): TodayActivitySummary {
  const tasksToday = tasks.filter(t => {
    const due = resolveTaskDueDate(t, todayISO);
    if (due === todayISO) return true;
    const completedLocal = parseISOToLocalDate(t.completedAt);
    return Boolean(t.done && completedLocal === todayISO && due === null);
  });
  const completedTasks = tasksToday.filter(t => t.done).length;
  const overdueTasks = tasks.filter(t => {
    if (t.done) return false;
    const due = resolveTaskDueDate(t, todayISO);
    return due !== null && due < todayISO;
  }).length;

  const remindersToday = reminders.filter(r => {
    if (r.status === 'dismissed') return false;
    if (r.scheduledDate === todayISO) return true;
    const completedLocal = parseISOToLocalDate(r.completedAt);
    return Boolean(r.done && completedLocal === todayISO);
  });
  const completedReminders = remindersToday.filter(r => r.done).length;
  const overdueReminders = reminders.filter(
    r =>
      r.status !== 'dismissed' &&
      !r.done &&
      (r.status === 'overdue' || r.scheduledDate < todayISO),
  ).length;

  let habitsScheduledToday = 0;
  let habitsCompletedToday = 0;
  for (const h of habits) {
    const completedSet = new Set(normalizeCompletedDates(h.completedDates));
    const schedule = resolveHabitScheduleOnDate(h, todayISO, todayISO);
    if (schedule.known && schedule.scheduled) {
      habitsScheduledToday += 1;
      if (completedSet.has(todayISO)) {
        habitsCompletedToday += 1;
      }
    }
  }

  return {
    todayISO,
    tasks: {
      completed: completedTasks,
      total: tasksToday.length,
      overdueCount: overdueTasks,
      scopeLabel: 'Due today (Today view)',
      emptyLabel: tasksToday.length === 0 ? 'None due today' : null,
    },
    reminders: {
      completed: completedReminders,
      total: remindersToday.length,
      overdueCount: overdueReminders,
      scopeLabel: 'Scheduled today (Today view)',
      emptyLabel: remindersToday.length === 0 ? 'None scheduled today' : null,
    },
    habits: {
      completed: habitsCompletedToday,
      total: habitsScheduledToday,
      overdueCount: 0,
      scopeLabel: 'Scheduled today (Today view)',
      emptyLabel:
        habitsScheduledToday === 0 ? 'None scheduled today' : null,
    },
  };
}

export function buildTaskInsightsReport(
  tasks: Task[],
  range: InsightsRangeKey = '30d',
  todayISO: string = toLocalISODate(),
): TaskInsightsReport {
  const candidates: string[] = [];
  for (const t of tasks) {
    const due = resolveTaskDueDate(t, todayISO);
    if (due) candidates.push(due);
    const comp = parseISOToLocalDate(t.completedAt);
    if (comp) candidates.push(comp);
    const created = parseISOToLocalDate(t.createdAt);
    if (created) candidates.push(created);
  }

  const { startISO, endISO } = resolveModuleRangeBounds(
    range,
    candidates,
    todayISO,
  );
  const formattedRange = formatRangeLabel(startISO, endISO);

  let savedCompletedTotal = 0;
  let completedInRange = 0;
  let undatedCompletedInRange = 0;
  let missingCompletionDateCount = 0;
  let recurringCompletedInRange = 0;
  let dueCohortTotal = 0;
  let dueCohortCompleted = 0;
  let onTimeCount = 0;
  let lateCount = 0;
  let openInRangeCount = 0;
  let overdueOpenCount = 0;

  const countsByDate = new Map<string, { count: number; cohortTotal: number }>();
  const bumpDate = (iso: string, countDelta: number, cohortDelta: number) => {
    const cur = countsByDate.get(iso) || { count: 0, cohortTotal: 0 };
    cur.count += countDelta;
    cur.cohortTotal += cohortDelta;
    countsByDate.set(iso, cur);
  };

  const history: TaskInsightsHistoryItem[] = [];

  for (const t of tasks) {
    const dueDate = resolveTaskDueDate(t, todayISO);
    const completedLocalISO = parseISOToLocalDate(t.completedAt);
    const isRecurring = Boolean(t.recurrence && t.recurrence !== 'none');

    if (t.done) {
      savedCompletedTotal += 1;
      if (!completedLocalISO) {
        missingCompletionDateCount += 1;
      }
    }

    if (dueDate && dueDate >= startISO && dueDate <= endISO) {
      dueCohortTotal += 1;
      if (t.done) {
        dueCohortCompleted += 1;
        bumpDate(dueDate, 1, 1);
        if (completedLocalISO) {
          if (completedLocalISO <= dueDate) onTimeCount += 1;
          else lateCount += 1;
        }
      } else {
        bumpDate(dueDate, 0, 1);
        openInRangeCount += 1;
        if (dueDate < todayISO) {
          overdueOpenCount += 1;
        }
        history.push({
          id: `task-open-${t.id}`,
          title: t.label,
          dateISO: dueDate,
          formattedDate: formatFullDateISO(dueDate),
          status: dueDate < todayISO ? 'overdue' : 'due',
          dueDate,
          isRecurring,
        });
      }
    }

    if (
      t.done &&
      completedLocalISO &&
      completedLocalISO >= startISO &&
      completedLocalISO <= endISO
    ) {
      completedInRange += 1;
      if (isRecurring) recurringCompletedInRange += 1;
      if (!dueDate) {
        undatedCompletedInRange += 1;
      }
      history.push({
        id: `task-done-${t.id}`,
        title: t.label,
        dateISO: completedLocalISO,
        formattedDate: formatFullDateISO(completedLocalISO),
        status: dueDate ? 'completed' : 'undated_completed',
        dueDate,
        isRecurring,
      });
    }
  }

  history.sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  const dueCompletionRate =
    dueCohortTotal > 0
      ? Math.round((dueCohortCompleted / dueCohortTotal) * 100)
      : null;

  const { granularity, buckets } = buildModuleTrendBuckets(
    range,
    startISO,
    endISO,
    countsByDate,
  );

  const observations: string[] = [];
  if (dueCohortTotal >= 3 && dueCompletionRate !== null) {
    observations.push(
      `${dueCohortCompleted} of ${dueCohortTotal} tasks due in this period are completed (${dueCompletionRate}%).`,
    );
  }
  if (undatedCompletedInRange > 0) {
    observations.push(
      `${undatedCompletedInRange} undated task completion${
        undatedCompletedInRange === 1 ? '' : 's'
      } recorded outside the due-date rate.`,
    );
  }
  if (observations.length < 2 && overdueOpenCount > 0) {
    observations.push(
      `${overdueOpenCount} due task${
        overdueOpenCount === 1 ? '' : 's'
      } in this range remain overdue.`,
    );
  }

  return {
    range,
    startISO,
    endISO,
    formattedRange,
    savedCompletedTotal,
    completedInRange,
    undatedCompletedInRange,
    missingCompletionDateCount,
    recurringCompletedInRange,
    dueCohortTotal,
    dueCohortCompleted,
    dueCompletionRate,
    onTimeCount,
    lateCount,
    openInRangeCount,
    overdueOpenCount,
    trendGranularity: granularity,
    trendBuckets: buckets,
    observations: observations.slice(0, 2),
    history,
  };
}

export function buildReminderInsightsReport(
  reminders: Reminder[],
  range: InsightsRangeKey = '30d',
  todayISO: string = toLocalISODate(),
): ReminderInsightsReport {
  const activeReminders = reminders.filter(r => r.status !== 'dismissed');
  const candidates: string[] = [];
  for (const r of activeReminders) {
    if (r.scheduledDate) candidates.push(r.scheduledDate);
    const comp = parseISOToLocalDate(r.completedAt);
    if (comp) candidates.push(comp);
  }

  const { startISO, endISO } = resolveModuleRangeBounds(
    range,
    candidates,
    todayISO,
  );
  const formattedRange = formatRangeLabel(startISO, endISO);

  let savedCompletedTotal = 0;
  let completedInRange = 0;
  let cohortTotal = 0;
  let cohortCompleted = 0;
  let openInRangeCount = 0;
  let overdueCount = 0;
  let snoozedActiveCount = 0;

  const countsByDate = new Map<string, { count: number; cohortTotal: number }>();
  const bumpDate = (iso: string, countDelta: number, cohortDelta: number) => {
    const cur = countsByDate.get(iso) || { count: 0, cohortTotal: 0 };
    cur.count += countDelta;
    cur.cohortTotal += cohortDelta;
    countsByDate.set(iso, cur);
  };

  const history: ReminderInsightsHistoryItem[] = [];
  const now = new Date();

  for (const r of activeReminders) {
    if (r.done) {
      savedCompletedTotal += 1;
    }
    const completedLocalISO = parseISOToLocalDate(r.completedAt);
    const effectiveCompletedISO = r.done
      ? completedLocalISO || r.scheduledDate
      : null;

    if (r.scheduledDate >= startISO && r.scheduledDate <= endISO) {
      cohortTotal += 1;
      if (r.done) {
        cohortCompleted += 1;
        bumpDate(r.scheduledDate, 1, 1);
      } else {
        bumpDate(r.scheduledDate, 0, 1);
        openInRangeCount += 1;
        const overdue =
          r.status === 'overdue' ||
          r.scheduledDate < todayISO ||
          isReminderOverdue(r, now);
        if (overdue) overdueCount += 1;
        if (r.snoozedUntil) snoozedActiveCount += 1;
        history.push({
          id: `rem-open-${r.id}`,
          title: r.title,
          dateISO: r.scheduledDate,
          formattedDate: formatFullDateISO(r.scheduledDate),
          status: overdue ? 'overdue' : 'open',
          snoozedActive: Boolean(r.snoozedUntil),
        });
      }
    }

    if (
      r.done &&
      effectiveCompletedISO &&
      effectiveCompletedISO >= startISO &&
      effectiveCompletedISO <= endISO
    ) {
      completedInRange += 1;
      history.push({
        id: `rem-done-${r.id}`,
        title: r.title,
        dateISO: effectiveCompletedISO,
        formattedDate: formatFullDateISO(effectiveCompletedISO),
        status: 'completed',
        snoozedActive: false,
      });
    }
  }

  history.sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  const cohortCompletionRate =
    cohortTotal > 0 ? Math.round((cohortCompleted / cohortTotal) * 100) : null;

  const { granularity, buckets } = buildModuleTrendBuckets(
    range,
    startISO,
    endISO,
    countsByDate,
  );

  const observations: string[] = [];
  if (cohortTotal >= 3 && cohortCompletionRate !== null) {
    observations.push(
      `${cohortCompleted} of ${cohortTotal} reminders scheduled in this period are completed (${cohortCompletionRate}%).`,
    );
  }
  if (overdueCount > 0) {
    observations.push(
      `${overdueCount} scheduled reminder${
        overdueCount === 1 ? '' : 's'
      } in this range are currently overdue.`,
    );
  }

  return {
    range,
    startISO,
    endISO,
    formattedRange,
    savedCompletedTotal,
    completedInRange,
    cohortTotal,
    cohortCompleted,
    cohortCompletionRate,
    openInRangeCount,
    overdueCount,
    snoozedActiveCount,
    trendGranularity: granularity,
    trendBuckets: buckets,
    observations: observations.slice(0, 2),
    history,
  };
}
