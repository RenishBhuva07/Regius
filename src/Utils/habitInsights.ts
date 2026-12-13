import {
  addDaysToISO,
  parseLocalISODate,
  toLocalISODate,
} from './taskDateUtils';
import {
  computeHabitStreak,
  getFrequencyForDateFromHistory,
  HabitRecordShape,
  isHabitScheduledOnDate,
  normalizeCompletedDates,
  normalizeScheduleHistory,
} from './habitUtils';

export type InsightsRangeKey = 'today' | '7d' | '30d' | '90d' | 'all';

export type HabitDayEvaluationStatus =
  | 'completed'
  | 'missed'
  | 'pending'
  | 'unscheduled'
  | 'off_schedule_completed'
  | 'confirmed_unknown_schedule'
  | 'unknown'
  | 'not_started'
  | 'future';

export type CalendarDayVisualStatus =
  | 'complete'
  | 'partial'
  | 'missed'
  | 'pending'
  | 'unscheduled'
  | 'unknown'
  | 'not_started'
  | 'future';

export type CoverageStatus =
  | 'complete'
  | 'partial'
  | 'no_scheduled'
  | 'unavailable';

export interface ResolvedHabitSchedule {
  known: boolean;
  scheduled: boolean;
  beforeCreation: boolean;
  isFuture: boolean;
  frequency?: string;
}

export interface HabitDayDetailEntry {
  habitId: string;
  habitTitle: string;
  accentColor: string;
  status: HabitDayEvaluationStatus;
  frequency?: string;
}

export interface CalendarDaySummary {
  dateISO: string;
  dayNumber: number;
  dayShort: string;
  isToday: boolean;
  status: CalendarDayVisualStatus;
  completedScheduled: number;
  eligibleScheduled: number;
  pendingCount: number;
  missedCount: number;
  offScheduleCount: number;
  unknownConfirmedCount: number;
  hasUnknownCoverage: boolean;
  entries: HabitDayDetailEntry[];
}

export interface ProgressTrendBucket {
  id: string;
  label: string;
  rangeLabel: string;
  startISO: string;
  endISO: string;
  completed: number;
  eligible: number;
  ratePercent: number | null;
  isPartial: boolean;
  hasUnknownCoverage: boolean;
}

export interface HabitStreakRecord {
  habitId: string;
  title: string;
  accentColor: string;
  currentStreak: number;
  bestRecordedStreak: number;
  totalCheckIns: number;
}

export interface PersonalBestsSummary {
  scope: 'all_time';
  scopeLabel: string;
  singleHabitCurrentStreak: number | null;
  singleHabitBestStreak: number | null;
  bestHabit: HabitStreakRecord | null;
  tiedBestHabitTitles: string[];
  hasSufficientEvidence: boolean;
  perHabitRecords: HabitStreakRecord[];
}

export interface HabitHistoryEntry {
  id: string;
  dateISO: string;
  formattedDate: string;
  habitId: string;
  habitTitle: string;
  accentColor: string;
  status:
    | 'completed'
    | 'missed'
    | 'pending'
    | 'off_schedule_completed'
    | 'confirmed_unknown_schedule';
  frequency?: string;
}

export interface PeriodComparison {
  previousStartISO: string;
  previousEndISO: string;
  previousRatePercent: number;
  deltaPercentagePoints: number;
  label: string;
}

export interface HabitInsightsObservation {
  id: string;
  text: string;
  tone: 'positive' | 'neutral' | 'attention';
}

export interface HabitInsightsReport {
  range: InsightsRangeKey;
  selectedHabitId: string | null;
  scopeLabel: string;
  startISO: string;
  endISO: string;
  formattedRange: string;
  totalDaysInRange: number;
  completedScheduled: number;
  eligibleScheduled: number;
  ratePercent: number | null;
  pendingTodayCount: number;
  missedCount: number;
  offScheduleCheckIns: number;
  confirmedUnknownCheckIns: number;
  coverageStatus: CoverageStatus;
  coverageNote: string | null;
  comparison: PeriodComparison | null;
  calendarDays: CalendarDaySummary[];
  trendGranularity: 'day' | 'week' | 'month';
  trendBuckets: ProgressTrendBucket[];
  personalBests: PersonalBestsSummary;
  history: HabitHistoryEntry[];
  observations: HabitInsightsObservation[];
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
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatShortDateISO(dateISO: string): string {
  const parsed = parseLocalISODate(dateISO);
  if (!parsed) return dateISO;
  return `${MONTH_SHORT[parsed.getMonth()]} ${parsed.getDate()}`;
}

export function formatFullDateISO(dateISO: string): string {
  const parsed = parseLocalISODate(dateISO);
  if (!parsed) return dateISO;
  return `${DAY_SHORT[parsed.getDay()]}, ${MONTH_SHORT[parsed.getMonth()]} ${parsed.getDate()}, ${parsed.getFullYear()}`;
}

export function formatRangeLabel(startISO: string, endISO: string): string {
  const start = parseLocalISODate(startISO);
  const end = parseLocalISODate(endISO);
  if (!start || !end) return `${startISO} – ${endISO}`;
  const sameYear = start.getFullYear() === end.getFullYear();
  const startText = sameYear
    ? `${MONTH_SHORT[start.getMonth()]} ${start.getDate()}`
    : `${MONTH_SHORT[start.getMonth()]} ${start.getDate()}, ${start.getFullYear()}`;
  const endText = `${MONTH_SHORT[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
  return `${startText} – ${endText}`;
}

export function getHabitCreatedLocalISO(
  habit: Pick<HabitRecordShape, 'createdAt'>,
): string | null {
  if (!habit.createdAt) return null;
  const parsed = new Date(habit.createdAt);
  if (Number.isNaN(parsed.getTime())) return null;
  return toLocalISODate(parsed);
}

/**
 * Resolves whether a habit's schedule on a given local date is known and scheduled.
 * - Future dates are excluded.
 * - Prospective `scheduleHistory` is authoritative from its earliest `effectiveFrom`.
 * - Without `scheduleHistory`, `createdAt` establishes when tracking began using `habit.frequency`.
 * - Legacy records lacking both `createdAt` and `scheduleHistory` have unknown schedule coverage.
 */
export function resolveHabitScheduleOnDate(
  habit: Pick<HabitRecordShape, 'frequency' | 'createdAt' | 'scheduleHistory'>,
  dateISO: string,
  todayISO: string = toLocalISODate(),
): ResolvedHabitSchedule {
  if (dateISO > todayISO) {
    return {
      known: false,
      scheduled: false,
      beforeCreation: false,
      isFuture: true,
    };
  }

  const createdLocalISO = getHabitCreatedLocalISO(habit);
  const scheduleHistory = normalizeScheduleHistory(habit.scheduleHistory);

  if (scheduleHistory.length > 0) {
    const earliestScheduleISO = scheduleHistory[0].effectiveFrom;
    if (dateISO >= earliestScheduleISO) {
      const freq =
        getFrequencyForDateFromHistory(scheduleHistory, dateISO) ||
        habit.frequency;
      return {
        known: true,
        scheduled: isHabitScheduledOnDate(freq, dateISO),
        beforeCreation: false,
        isFuture: false,
        frequency: freq,
      };
    }

    const beforeCreation =
      createdLocalISO !== null && dateISO < createdLocalISO;
    return {
      known: false,
      scheduled: false,
      beforeCreation,
      isFuture: false,
    };
  }

  if (createdLocalISO !== null) {
    if (dateISO < createdLocalISO) {
      return {
        known: false,
        scheduled: false,
        beforeCreation: true,
        isFuture: false,
      };
    }
    if (dateISO === todayISO) {
      return {
        known: true,
        scheduled: isHabitScheduledOnDate(habit.frequency, dateISO),
        beforeCreation: false,
        isFuture: false,
        frequency: habit.frequency,
      };
    }
    return {
      known: false,
      scheduled: false,
      beforeCreation: false,
      isFuture: false,
    };
  }

  return {
    known: false,
    scheduled: false,
    beforeCreation: false,
    isFuture: false,
  };
}

export function evaluateHabitOnDate(
  habit: HabitRecordShape,
  completedSet: Set<string>,
  dateISO: string,
  todayISO: string,
): {
  status: HabitDayEvaluationStatus;
  frequency?: string;
  eligible: number;
  completed: number;
  pending: number;
  missed: number;
  offScheduleCompleted: number;
  confirmedUnknown: number;
  unknownCoverage: boolean;
  verifiedDay: boolean;
} {
  const isCompleted = completedSet.has(dateISO);
  const isToday = dateISO === todayISO;
  const schedule = resolveHabitScheduleOnDate(habit, dateISO, todayISO);

  if (schedule.isFuture) {
    return {
      status: 'future',
      eligible: 0,
      completed: 0,
      pending: 0,
      missed: 0,
      offScheduleCompleted: 0,
      confirmedUnknown: 0,
      unknownCoverage: false,
      verifiedDay: false,
    };
  }

  if (schedule.known) {
    if (schedule.scheduled) {
      if (isCompleted) {
        return {
          status: 'completed',
          frequency: schedule.frequency,
          eligible: 1,
          completed: 1,
          pending: 0,
          missed: 0,
          offScheduleCompleted: 0,
          confirmedUnknown: 0,
          unknownCoverage: false,
          verifiedDay: true,
        };
      }
      if (isToday) {
        return {
          status: 'pending',
          frequency: schedule.frequency,
          eligible: 0,
          completed: 0,
          pending: 1,
          missed: 0,
          offScheduleCompleted: 0,
          confirmedUnknown: 0,
          unknownCoverage: false,
          verifiedDay: true,
        };
      }
      return {
        status: 'missed',
        frequency: schedule.frequency,
        eligible: 1,
        completed: 0,
        pending: 0,
        missed: 1,
        offScheduleCompleted: 0,
        confirmedUnknown: 0,
        unknownCoverage: false,
        verifiedDay: true,
      };
    }

    if (isCompleted) {
      return {
        status: 'off_schedule_completed',
        frequency: schedule.frequency,
        eligible: 0,
        completed: 0,
        pending: 0,
        missed: 0,
        offScheduleCompleted: 1,
        confirmedUnknown: 0,
        unknownCoverage: false,
        verifiedDay: true,
      };
    }

    return {
      status: 'unscheduled',
      frequency: schedule.frequency,
      eligible: 0,
      completed: 0,
      pending: 0,
      missed: 0,
      offScheduleCompleted: 0,
      confirmedUnknown: 0,
      unknownCoverage: false,
      verifiedDay: true,
    };
  }

  if (isCompleted) {
    return {
      status: 'confirmed_unknown_schedule',
      eligible: 0,
      completed: 0,
      pending: 0,
      missed: 0,
      offScheduleCompleted: 0,
      confirmedUnknown: 1,
      unknownCoverage: true,
      verifiedDay: false,
    };
  }

  if (schedule.beforeCreation) {
    return {
      status: 'not_started',
      eligible: 0,
      completed: 0,
      pending: 0,
      missed: 0,
      offScheduleCompleted: 0,
      confirmedUnknown: 0,
      unknownCoverage: false,
      verifiedDay: false,
    };
  }

  return {
    status: 'unknown',
    eligible: 0,
    completed: 0,
    pending: 0,
    missed: 0,
    offScheduleCompleted: 0,
    confirmedUnknown: 0,
    unknownCoverage: true,
    verifiedDay: false,
  };
}

export function computeBestRecordedStreak(
  habit: HabitRecordShape,
  todayISO: string = toLocalISODate(),
): number {
  const completedDates = normalizeCompletedDates(habit.completedDates).filter(
    d => d <= todayISO,
  );
  if (completedDates.length === 0) return 0;

  const completedSet = new Set(completedDates);
  const scheduleHistory = normalizeScheduleHistory(habit.scheduleHistory);
  const startISO = completedDates[0];
  let best = 0;
  let running = 0;
  let cursor = startISO;

  for (let i = 0; i < 3650 && cursor <= todayISO; i++) {
    const done = completedSet.has(cursor);
    if (done) {
      running += 1;
      if (running > best) best = running;
    } else if (cursor !== todayISO) {
      const freq =
        getFrequencyForDateFromHistory(scheduleHistory, cursor) ??
        habit.frequency;
      const scheduled = isHabitScheduledOnDate(freq, cursor);
      if (scheduled) {
        running = 0;
      }
    }
    cursor = addDaysToISO(cursor, 1);
  }

  return best;
}

export function enumerateDatesInclusive(
  startISO: string,
  endISO: string,
): string[] {
  if (startISO > endISO) return [];
  const dates: string[] = [];
  let cursor = startISO;
  for (let i = 0; i < 3650 && cursor <= endISO; i++) {
    dates.push(cursor);
    cursor = addDaysToISO(cursor, 1);
  }
  return dates;
}

export function resolveRangeBounds(
  range: InsightsRangeKey,
  scopedHabits: HabitRecordShape[],
  todayISO: string = toLocalISODate(),
): { startISO: string; endISO: string } {
  if (range === 'today') {
    return { startISO: todayISO, endISO: todayISO };
  }
  if (range === '7d') {
    return { startISO: addDaysToISO(todayISO, -6), endISO: todayISO };
  }
  if (range === '30d') {
    return { startISO: addDaysToISO(todayISO, -29), endISO: todayISO };
  }
  if (range === '90d') {
    return { startISO: addDaysToISO(todayISO, -89), endISO: todayISO };
  }

  const candidates: string[] = [];
  for (const h of scopedHabits) {
    const createdISO = getHabitCreatedLocalISO(h);
    if (createdISO && createdISO <= todayISO) candidates.push(createdISO);
    const history = normalizeScheduleHistory(h.scheduleHistory);
    if (history.length > 0 && history[0].effectiveFrom <= todayISO) {
      candidates.push(history[0].effectiveFrom);
    }
    const dates = normalizeCompletedDates(h.completedDates);
    if (dates.length > 0 && dates[0] <= todayISO) {
      candidates.push(dates[0]);
    }
  }

  if (candidates.length === 0) {
    return { startISO: todayISO, endISO: todayISO };
  }
  candidates.sort();
  return { startISO: candidates[0], endISO: todayISO };
}

interface WindowAggregate {
  completedScheduled: number;
  eligibleScheduled: number;
  ratePercent: number | null;
  pendingTodayCount: number;
  missedCount: number;
  offScheduleCheckIns: number;
  confirmedUnknownCheckIns: number;
  hasUnknownCoverage: boolean;
  verifiedHabitDays: number;
  coverageStatus: CoverageStatus;
  calendarDays: CalendarDaySummary[];
  history: HabitHistoryEntry[];
}

function evaluateWindow(
  scopedHabits: HabitRecordShape[],
  startISO: string,
  endISO: string,
  todayISO: string,
  includeDetails: boolean,
): WindowAggregate {
  const dates = enumerateDatesInclusive(startISO, endISO);
  const completedSets = new Map<string, Set<string>>();
  for (const h of scopedHabits) {
    completedSets.set(h.id, new Set(normalizeCompletedDates(h.completedDates)));
  }

  let completedScheduled = 0;
  let eligibleScheduled = 0;
  let pendingTodayCount = 0;
  let missedCount = 0;
  let offScheduleCheckIns = 0;
  let confirmedUnknownCheckIns = 0;
  let hasUnknownCoverage = false;
  let verifiedHabitDays = 0;

  const calendarDays: CalendarDaySummary[] = [];
  const history: HabitHistoryEntry[] = [];

  for (const dateISO of dates) {
    let dayCompleted = 0;
    let dayEligible = 0;
    let dayPending = 0;
    let dayMissed = 0;
    let dayOffSchedule = 0;
    let dayUnknownConfirmed = 0;
    let dayUnknown = false;
    let dayNotStartedCount = 0;
    const entries: HabitDayDetailEntry[] = [];

    for (const habit of scopedHabits) {
      const set = completedSets.get(habit.id)!;
      const evalResult = evaluateHabitOnDate(habit, set, dateISO, todayISO);

      completedScheduled += evalResult.completed;
      eligibleScheduled += evalResult.eligible;
      pendingTodayCount += evalResult.pending;
      missedCount += evalResult.missed;
      offScheduleCheckIns += evalResult.offScheduleCompleted;
      confirmedUnknownCheckIns += evalResult.confirmedUnknown;
      if (evalResult.unknownCoverage) {
        hasUnknownCoverage = true;
        dayUnknown = true;
      }
      if (evalResult.verifiedDay) {
        verifiedHabitDays += 1;
      }
      if (evalResult.status === 'not_started') {
        dayNotStartedCount += 1;
      }

      dayCompleted += evalResult.completed;
      dayEligible += evalResult.eligible;
      dayPending += evalResult.pending;
      dayMissed += evalResult.missed;
      dayOffSchedule += evalResult.offScheduleCompleted;
      dayUnknownConfirmed += evalResult.confirmedUnknown;

      if (includeDetails) {
        entries.push({
          habitId: habit.id,
          habitTitle: habit.title,
          accentColor: habit.accentColor,
          status: evalResult.status,
          frequency: evalResult.frequency,
        });

        if (
          evalResult.status === 'completed' ||
          evalResult.status === 'missed' ||
          evalResult.status === 'pending' ||
          evalResult.status === 'off_schedule_completed' ||
          evalResult.status === 'confirmed_unknown_schedule'
        ) {
          history.push({
            id: `${dateISO}__${habit.id}`,
            dateISO,
            formattedDate: formatFullDateISO(dateISO),
            habitId: habit.id,
            habitTitle: habit.title,
            accentColor: habit.accentColor,
            status: evalResult.status,
            frequency: evalResult.frequency,
          });
        }
      }
    }

    if (includeDetails) {
      const parsed = parseLocalISODate(dateISO);
      const dayNumber = parsed ? parsed.getDate() : 0;
      const dayShort = parsed ? DAY_SHORT[parsed.getDay()] : '';
      const totalHabits = scopedHabits.length;

      let visualStatus: CalendarDayVisualStatus = 'unscheduled';
      if (dateISO > todayISO) {
        visualStatus = 'future';
      } else if (totalHabits === 0) {
        visualStatus = 'unscheduled';
      } else if (dayCompleted > 0 && (dayMissed > 0 || dayPending > 0)) {
        visualStatus = 'partial';
      } else if (dayCompleted > 0 && dayMissed === 0 && dayPending === 0) {
        visualStatus = 'complete';
      } else if (dayPending > 0) {
        visualStatus = 'pending';
      } else if (dayMissed > 0) {
        visualStatus = 'missed';
      } else if (dayUnknownConfirmed > 0) {
        visualStatus = 'complete';
      } else if (dayOffSchedule > 0) {
        visualStatus = 'complete';
      } else if (dayUnknown) {
        visualStatus = 'unknown';
      } else if (dayNotStartedCount === totalHabits) {
        visualStatus = 'not_started';
      } else {
        visualStatus = 'unscheduled';
      }

      calendarDays.push({
        dateISO,
        dayNumber,
        dayShort,
        isToday: dateISO === todayISO,
        status: visualStatus,
        completedScheduled: dayCompleted,
        eligibleScheduled: dayEligible,
        pendingCount: dayPending,
        missedCount: dayMissed,
        offScheduleCount: dayOffSchedule,
        unknownConfirmedCount: dayUnknownConfirmed,
        hasUnknownCoverage: dayUnknown,
        entries,
      });
    }
  }

  const ratePercent =
    eligibleScheduled > 0
      ? Math.round((completedScheduled / eligibleScheduled) * 100)
      : null;

  let coverageStatus: CoverageStatus = 'complete';
  if (eligibleScheduled === 0) {
    coverageStatus =
      hasUnknownCoverage && verifiedHabitDays === 0
        ? 'unavailable'
        : 'no_scheduled';
  } else if (hasUnknownCoverage) {
    coverageStatus = 'partial';
  }

  if (includeDetails) {
    history.sort((a, b) => {
      if (a.dateISO !== b.dateISO) return b.dateISO.localeCompare(a.dateISO);
      return a.habitTitle.localeCompare(b.habitTitle);
    });
  }

  return {
    completedScheduled,
    eligibleScheduled,
    ratePercent,
    pendingTodayCount,
    missedCount,
    offScheduleCheckIns,
    confirmedUnknownCheckIns,
    hasUnknownCoverage,
    verifiedHabitDays,
    coverageStatus,
    calendarDays,
    history,
  };
}

function buildTrendBuckets(
  range: InsightsRangeKey,
  startISO: string,
  endISO: string,
  calendarDays: CalendarDaySummary[],
): { granularity: 'day' | 'week' | 'month'; buckets: ProgressTrendBucket[] } {
  if (calendarDays.length === 0) {
    return { granularity: 'day', buckets: [] };
  }

  if (range === 'today' || range === '7d') {
    const buckets: ProgressTrendBucket[] = calendarDays.map(day => ({
      id: day.dateISO,
      label: day.dayShort.slice(0, 1),
      rangeLabel: formatShortDateISO(day.dateISO),
      startISO: day.dateISO,
      endISO: day.dateISO,
      completed: day.completedScheduled,
      eligible: day.eligibleScheduled,
      ratePercent:
        day.eligibleScheduled > 0
          ? Math.round((day.completedScheduled / day.eligibleScheduled) * 100)
          : null,
      isPartial: false,
      hasUnknownCoverage: day.hasUnknownCoverage,
    }));
    return { granularity: 'day', buckets };
  }

  const totalDays = calendarDays.length;
  const useMonthly = range === 'all' && totalDays > 120;

  if (useMonthly) {
    const byMonth = new Map<string, CalendarDaySummary[]>();
    for (const day of calendarDays) {
      const monthKey = day.dateISO.slice(0, 7);
      const list = byMonth.get(monthKey) || [];
      list.push(day);
      byMonth.set(monthKey, list);
    }

    const buckets: ProgressTrendBucket[] = Array.from(byMonth.entries()).map(
      ([monthKey, days]) => {
        const bStart = days[0].dateISO;
        const bEnd = days[days.length - 1].dateISO;
        const parsed = parseLocalISODate(bStart);
        const label = parsed ? MONTH_SHORT[parsed.getMonth()] : monthKey;
        const completed = days.reduce((s, d) => s + d.completedScheduled, 0);
        const eligible = days.reduce((s, d) => s + d.eligibleScheduled, 0);
        const hasUnknown = days.some(d => d.hasUnknownCoverage);
        const daysInMonth = parsed
          ? new Date(parsed.getFullYear(), parsed.getMonth() + 1, 0).getDate()
          : 30;
        return {
          id: monthKey,
          label,
          rangeLabel: `${formatShortDateISO(bStart)} – ${formatShortDateISO(bEnd)}`,
          startISO: bStart,
          endISO: bEnd,
          completed,
          eligible,
          ratePercent:
            eligible > 0 ? Math.round((completed / eligible) * 100) : null,
          isPartial: days.length < daysInMonth,
          hasUnknownCoverage: hasUnknown,
        };
      },
    );

    return { granularity: 'month', buckets };
  }

  // Weekly buckets aligned to Monday..Sunday, clipped to [startISO, endISO]
  const byWeek = new Map<string, CalendarDaySummary[]>();
  for (const day of calendarDays) {
    const parsed = parseLocalISODate(day.dateISO);
    const jsDay = parsed ? parsed.getDay() : 1;
    const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
    const mondayISO = addDaysToISO(day.dateISO, mondayOffset);
    const list = byWeek.get(mondayISO) || [];
    list.push(day);
    byWeek.set(mondayISO, list);
  }

  const buckets: ProgressTrendBucket[] = Array.from(byWeek.entries()).map(
    ([mondayISO, days]) => {
      const bStart = days[0].dateISO;
      const bEnd = days[days.length - 1].dateISO;
      const completed = days.reduce((s, d) => s + d.completedScheduled, 0);
      const eligible = days.reduce((s, d) => s + d.eligibleScheduled, 0);
      const hasUnknown = days.some(d => d.hasUnknownCoverage);
      const isPartial =
        bStart === startISO || bEnd === endISO ? days.length < 7 : false;
      return {
        id: mondayISO,
        label: formatShortDateISO(bStart),
        rangeLabel: `${formatShortDateISO(bStart)} – ${formatShortDateISO(bEnd)}`,
        startISO: bStart,
        endISO: bEnd,
        completed,
        eligible,
        ratePercent:
          eligible > 0 ? Math.round((completed / eligible) * 100) : null,
        isPartial,
        hasUnknownCoverage: hasUnknown,
      };
    },
  );

  return { granularity: 'week', buckets };
}

function buildPersonalBests(
  scopedHabits: HabitRecordShape[],
  selectedHabitId: string | null,
  todayISO: string,
): PersonalBestsSummary {
  const perHabitRecords: HabitStreakRecord[] = scopedHabits.map(habit => {
    const completedDates = normalizeCompletedDates(habit.completedDates);
    const scheduleHistory = normalizeScheduleHistory(habit.scheduleHistory);
    const currentStreak = computeHabitStreak(
      completedDates,
      habit.frequency,
      todayISO,
      scheduleHistory,
    );
    const bestRecordedStreak = computeBestRecordedStreak(habit, todayISO);
    return {
      habitId: habit.id,
      title: habit.title,
      accentColor: habit.accentColor,
      currentStreak,
      bestRecordedStreak,
      totalCheckIns: completedDates.length,
    };
  });

  if (selectedHabitId !== null && perHabitRecords.length === 1) {
    const record = perHabitRecords[0];
    return {
      scope: 'all_time',
      scopeLabel: 'All recorded time',
      singleHabitCurrentStreak: record.currentStreak,
      singleHabitBestStreak: record.bestRecordedStreak,
      bestHabit: record.bestRecordedStreak > 0 ? record : null,
      tiedBestHabitTitles: [],
      hasSufficientEvidence: record.bestRecordedStreak > 0,
      perHabitRecords,
    };
  }

  const maxBest = perHabitRecords.reduce(
    (max, r) => Math.max(max, r.bestRecordedStreak),
    0,
  );
  if (maxBest === 0) {
    return {
      scope: 'all_time',
      scopeLabel: 'All recorded time',
      singleHabitCurrentStreak: null,
      singleHabitBestStreak: null,
      bestHabit: null,
      tiedBestHabitTitles: [],
      hasSufficientEvidence: false,
      perHabitRecords,
    };
  }

  const topTied = perHabitRecords
    .filter(r => r.bestRecordedStreak === maxBest)
    .sort((a, b) => {
      if (b.currentStreak !== a.currentStreak) {
        return b.currentStreak - a.currentStreak;
      }
      if (b.totalCheckIns !== a.totalCheckIns) {
        return b.totalCheckIns - a.totalCheckIns;
      }
      return a.title.localeCompare(b.title);
    });

  const sortedRecords = [...perHabitRecords].sort((a, b) => {
    if (b.bestRecordedStreak !== a.bestRecordedStreak) {
      return b.bestRecordedStreak - a.bestRecordedStreak;
    }
    if (b.currentStreak !== a.currentStreak) {
      return b.currentStreak - a.currentStreak;
    }
    return a.title.localeCompare(b.title);
  });

  return {
    scope: 'all_time',
    scopeLabel: 'All recorded time',
    singleHabitCurrentStreak: null,
    singleHabitBestStreak: null,
    bestHabit: topTied[0],
    tiedBestHabitTitles:
      topTied.length > 1 ? topTied.map(t => t.title) : [],
    hasSufficientEvidence: true,
    perHabitRecords: sortedRecords,
  };
}

function buildObservations(params: {
  scopedHabits: HabitRecordShape[];
  selectedHabitId: string | null;
  eligibleScheduled: number;
  completedScheduled: number;
  ratePercent: number | null;
  comparison: PeriodComparison | null;
  calendarDays: CalendarDaySummary[];
  startISO: string;
  endISO: string;
  todayISO: string;
}): HabitInsightsObservation[] {
  const {
    scopedHabits,
    selectedHabitId,
    eligibleScheduled,
    ratePercent,
    comparison,
    calendarDays,
    startISO,
    endISO,
    todayISO,
  } = params;

  if (eligibleScheduled < 5 || ratePercent === null) {
    return [];
  }

  const observations: HabitInsightsObservation[] = [];

  if (comparison && Math.abs(comparison.deltaPercentagePoints) >= 5) {
    const dir = comparison.deltaPercentagePoints > 0 ? 'up' : 'down';
    const absDelta = Math.abs(comparison.deltaPercentagePoints);
    observations.push({
      id: 'period-delta',
      tone: comparison.deltaPercentagePoints > 0 ? 'positive' : 'attention',
      text: `Completion is ${dir} ${absDelta} percentage points compared with the previous period (${comparison.previousRatePercent}%).`,
    });
  }

  if (selectedHabitId === null && scopedHabits.length >= 2) {
    const habitRates: Array<{ title: string; rate: number; eligible: number }> =
      [];
    for (const h of scopedHabits) {
      const win = evaluateWindow([h], startISO, endISO, todayISO, false);
      if (win.eligibleScheduled >= 5 && win.ratePercent !== null) {
        habitRates.push({
          title: h.title,
          rate: win.ratePercent,
          eligible: win.eligibleScheduled,
        });
      }
    }
    if (habitRates.length >= 2) {
      habitRates.sort((a, b) => b.rate - a.rate || a.title.localeCompare(b.title));
      const top = habitRates[0];
      const bottom = habitRates[habitRates.length - 1];
      if (top.rate - bottom.rate >= 20) {
        observations.push({
          id: 'habit-spread',
          tone: 'neutral',
          text: `${top.title} leads at ${top.rate}%, while ${bottom.title} is at ${bottom.rate}% across verified scheduled days.`,
        });
      }
    }
  }

  if (observations.length < 2 && calendarDays.length >= 14) {
    const weekdayStats = new Map<number, { completed: number; eligible: number }>();
    for (const day of calendarDays) {
      if (day.eligibleScheduled === 0) continue;
      const parsed = parseLocalISODate(day.dateISO);
      if (!parsed) continue;
      const dow = parsed.getDay();
      const cur = weekdayStats.get(dow) || { completed: 0, eligible: 0 };
      cur.completed += day.completedScheduled;
      cur.eligible += day.eligibleScheduled;
      weekdayStats.set(dow, cur);
    }

    const qualified = Array.from(weekdayStats.entries())
      .filter(([, s]) => s.eligible >= 2)
      .map(([dow, s]) => ({
        dow,
        rate: Math.round((s.completed / s.eligible) * 100),
      }));

    if (qualified.length >= 3) {
      qualified.sort((a, b) => b.rate - a.rate || a.dow - b.dow);
      const bestDay = qualified[0];
      const lowestDay = qualified[qualified.length - 1];
      if (bestDay.rate - lowestDay.rate >= 20) {
        observations.push({
          id: 'weekday-pattern',
          tone: 'neutral',
          text: `${DAY_SHORT[bestDay.dow]}s have your highest completion (${bestDay.rate}%), while ${DAY_SHORT[lowestDay.dow]}s are lowest (${lowestDay.rate}%).`,
        });
      }
    }
  }

  if (observations.length === 0) {
    if (ratePercent >= 85) {
      observations.push({
        id: 'steady-high',
        tone: 'positive',
        text: `Strong consistency at ${ratePercent}% across ${eligibleScheduled} scheduled occurrences.`,
      });
    } else if (ratePercent < 50) {
      observations.push({
        id: 'rebuilding',
        tone: 'attention',
        text: `Completion is ${ratePercent}% across ${eligibleScheduled} scheduled occurrences; focusing on one anchor habit may help.`,
      });
    }
  }

  return observations.slice(0, 2);
}

export function buildHabitInsightsReport(
  habits: HabitRecordShape[],
  options: {
    selectedHabitId?: string | null;
    range?: InsightsRangeKey;
    todayISO?: string;
  } = {},
): HabitInsightsReport {
  const todayISO = options.todayISO || toLocalISODate();
  const range: InsightsRangeKey = options.range || '30d';
  const selectedHabit = options.selectedHabitId
    ? habits.find(h => h.id === options.selectedHabitId) || null
    : null;
  const selectedHabitId = selectedHabit ? selectedHabit.id : null;
  const scopedHabits = selectedHabit ? [selectedHabit] : habits;

  const scopeLabel = selectedHabit
    ? selectedHabit.title
    : `All Habits (${habits.length})`;

  const { startISO, endISO } = resolveRangeBounds(range, scopedHabits, todayISO);
  const formattedRange = formatRangeLabel(startISO, endISO);
  const windowAgg = evaluateWindow(scopedHabits, startISO, endISO, todayISO, true);
  const totalDaysInRange = windowAgg.calendarDays.length;

  let comparison: PeriodComparison | null = null;
  if (
    range !== 'today' &&
    range !== 'all' &&
    windowAgg.eligibleScheduled > 0 &&
    windowAgg.coverageStatus !== 'unavailable'
  ) {
    const windowLength = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const prevEndISO = addDaysToISO(startISO, -1);
    const prevStartISO = addDaysToISO(startISO, -windowLength);
    const prevAgg = evaluateWindow(
      scopedHabits,
      prevStartISO,
      prevEndISO,
      todayISO,
      false,
    );

    const hasComparableCoverage =
      prevAgg.eligibleScheduled > 0 &&
      prevAgg.coverageStatus !== 'unavailable' &&
      prevAgg.verifiedHabitDays >= Math.ceil(windowAgg.verifiedHabitDays * 0.5);

    if (
      hasComparableCoverage &&
      prevAgg.ratePercent !== null &&
      windowAgg.ratePercent !== null
    ) {
      const delta = windowAgg.ratePercent - prevAgg.ratePercent;
      const sign = delta > 0 ? '+' : '';
      comparison = {
        previousStartISO: prevStartISO,
        previousEndISO: prevEndISO,
        previousRatePercent: prevAgg.ratePercent,
        deltaPercentagePoints: delta,
        label:
          delta === 0
            ? `Same as prev ${windowLength}d`
            : `${sign}${delta}% vs prev ${windowLength}d`,
      };
    }
  }

  let coverageNote: string | null = null;
  if (windowAgg.coverageStatus === 'partial') {
    coverageNote =
      'Some earlier dates lack verified schedule history and are excluded from the completion rate.';
  } else if (windowAgg.coverageStatus === 'unavailable') {
    coverageNote =
      'Schedule history is unavailable for these legacy records; confirmed check-ins are still shown below.';
  }

  const { granularity, buckets } = buildTrendBuckets(
    range,
    startISO,
    endISO,
    windowAgg.calendarDays,
  );
  const personalBests = buildPersonalBests(
    scopedHabits,
    selectedHabitId,
    todayISO,
  );
  const observations = buildObservations({
    scopedHabits,
    selectedHabitId,
    eligibleScheduled: windowAgg.eligibleScheduled,
    completedScheduled: windowAgg.completedScheduled,
    ratePercent: windowAgg.ratePercent,
    comparison,
    calendarDays: windowAgg.calendarDays,
    startISO,
    endISO,
    todayISO,
  });

  return {
    range,
    selectedHabitId,
    scopeLabel,
    startISO,
    endISO,
    formattedRange,
    totalDaysInRange,
    completedScheduled: windowAgg.completedScheduled,
    eligibleScheduled: windowAgg.eligibleScheduled,
    ratePercent: windowAgg.ratePercent,
    pendingTodayCount: windowAgg.pendingTodayCount,
    missedCount: windowAgg.missedCount,
    offScheduleCheckIns: windowAgg.offScheduleCheckIns,
    confirmedUnknownCheckIns: windowAgg.confirmedUnknownCheckIns,
    coverageStatus: windowAgg.coverageStatus,
    coverageNote,
    comparison,
    calendarDays: windowAgg.calendarDays,
    trendGranularity: granularity,
    trendBuckets: buckets,
    personalBests,
    history: windowAgg.history,
    observations,
  };
}
