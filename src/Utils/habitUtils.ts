import { addDaysToISO, parseLocalISODate, toLocalISODate } from './taskDateUtils';

export interface HabitScheduleEntry {
  effectiveFrom: string; // local YYYY-MM-DD
  frequency: string;
}

export interface HabitRecordShape {
  id: string;
  title: string;
  category: 'morning' | 'mindful' | 'evening';
  streak: number;
  frequency: string;
  completed: boolean;
  timeOfDay: string;
  accentColor: string;
  completedDates?: string[];
  notes?: string;
  createdAt?: string;
  scheduleHistory?: HabitScheduleEntry[];
}

export interface HabitDayStatus {
  dateISO: string;
  dayLabel: string;
  isToday: boolean;
  completed: boolean;
  scheduled: boolean;
}

export interface WeekMomentumDay {
  dateISO: string;
  label: string;
  isToday: boolean;
  isPast: boolean;
  isFilled: boolean;
  completedCount: number;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES_LOWER = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function normalizeCompletedDates(dates?: unknown): string[] {
  if (!Array.isArray(dates)) return [];
  const unique = new Set<string>();
  for (const item of dates) {
    if (typeof item === 'string' && ISO_DATE_RE.test(item)) {
      unique.add(item);
    }
  }
  return Array.from(unique).sort();
}

export function isHabitScheduledOnDate(
  frequency: string | undefined,
  dateISO: string,
): boolean {
  const parsed = parseLocalISODate(dateISO);
  if (!parsed) return true;
  const day = parsed.getDay(); // 0=Sun..6=Sat
  const normalized = (frequency || 'daily').trim().toLowerCase();

  if (!normalized || normalized === 'daily' || normalized === 'every day') {
    return true;
  }
  if (normalized === 'weekdays') {
    return day >= 1 && day <= 5;
  }
  if (normalized === 'weekends') {
    return day === 0 || day === 6;
  }

  const matchedDays = DAY_NAMES_LOWER.filter(token => normalized.includes(token));
  if (matchedDays.length > 0) {
    return matchedDays.includes(DAY_NAMES_LOWER[day]);
  }

  return true;
}

export function normalizeScheduleHistory(
  history?: unknown,
): HabitScheduleEntry[] {
  if (!Array.isArray(history)) return [];
  const byDate = new Map<string, string>();
  for (const entry of history) {
    if (
      entry &&
      typeof entry === 'object' &&
      typeof (entry as HabitScheduleEntry).effectiveFrom === 'string' &&
      ISO_DATE_RE.test((entry as HabitScheduleEntry).effectiveFrom) &&
      typeof (entry as HabitScheduleEntry).frequency === 'string' &&
      (entry as HabitScheduleEntry).frequency.trim().length > 0
    ) {
      byDate.set(
        (entry as HabitScheduleEntry).effectiveFrom,
        (entry as HabitScheduleEntry).frequency.trim(),
      );
    }
  }
  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([effectiveFrom, frequency]) => ({ effectiveFrom, frequency }));
}

export function getFrequencyForDateFromHistory(
  scheduleHistory: HabitScheduleEntry[] | undefined,
  dateISO: string,
): string | undefined {
  if (!scheduleHistory || scheduleHistory.length === 0) return undefined;
  let active: string | undefined;
  for (const entry of scheduleHistory) {
    if (entry.effectiveFrom <= dateISO) {
      active = entry.frequency;
    } else {
      break;
    }
  }
  return active;
}

export function computeHabitStreak(
  completedDates: string[] | undefined,
  frequency: string | undefined,
  todayISO: string = toLocalISODate(),
  scheduleHistory?: HabitScheduleEntry[],
): number {
  const completedSet = new Set(normalizeCompletedDates(completedDates));
  if (completedSet.size === 0) return 0;

  const normalizedHistory = normalizeScheduleHistory(scheduleHistory);
  let streak = 0;
  let cursorISO = todayISO;

  for (let i = 0; i < 3650; i++) {
    const doneOnDay = completedSet.has(cursorISO);
    if (cursorISO === todayISO) {
      if (doneOnDay) {
        streak += 1;
      }
      cursorISO = addDaysToISO(cursorISO, -1);
      continue;
    }

    const effectiveFrequency =
      getFrequencyForDateFromHistory(normalizedHistory, cursorISO) ?? frequency;
    const scheduled = isHabitScheduledOnDate(effectiveFrequency, cursorISO);
    if (doneOnDay) {
      streak += 1;
    } else if (scheduled) {
      break;
    }

    cursorISO = addDaysToISO(cursorISO, -1);
  }

  return streak;
}

export function deriveHabitState<T extends HabitRecordShape>(
  habit: T,
  todayISO: string = toLocalISODate(),
): T {
  const completedDates = normalizeCompletedDates(habit.completedDates);
  const completed = completedDates.includes(todayISO);
  const scheduleHistory = normalizeScheduleHistory(habit.scheduleHistory);
  const streak = computeHabitStreak(
    completedDates,
    habit.frequency,
    todayISO,
    scheduleHistory,
  );
  return {
    ...habit,
    completedDates,
    ...(scheduleHistory.length > 0 ? { scheduleHistory } : {}),
    completed,
    streak,
  };
}

/**
 * Hydrates a persisted habit safely.
 * Preserves existing fields and valid completedDates without fabricating dates
 * from legacy `completed` or `streak` fields.
 */
export function hydrateStoredHabit<T extends HabitRecordShape>(
  raw: Partial<T> & Pick<HabitRecordShape, 'id' | 'title'>,
  todayISO: string = toLocalISODate(),
): T {
  const normalizedCategory =
    raw.category === 'mindful' || raw.category === 'evening'
      ? raw.category
      : 'morning';

  const completedDates = normalizeCompletedDates(raw.completedDates);
  const scheduleHistory = normalizeScheduleHistory(raw.scheduleHistory);

  const hydrated = {
    ...raw,
    id: raw.id,
    title: raw.title,
    category: normalizedCategory,
    frequency: raw.frequency || 'Daily',
    timeOfDay: raw.timeOfDay || '08:00 AM',
    accentColor: raw.accentColor || '#4A7C59',
    completedDates,
    ...(scheduleHistory.length > 0 ? { scheduleHistory } : {}),
    completed: false,
    streak: 0,
  } as T;

  return deriveHabitState(hydrated, todayISO);
}

export function toggleHabitCheckIn<T extends HabitRecordShape>(
  habit: T,
  todayISO: string = toLocalISODate(),
): T {
  const existing = normalizeCompletedDates(habit.completedDates);
  const hasToday = existing.includes(todayISO);
  const nextDates = hasToday
    ? existing.filter(d => d !== todayISO)
    : [...existing, todayISO].sort();

  return deriveHabitState(
    {
      ...habit,
      completedDates: nextDates,
    },
    todayISO,
  );
}

/** Idempotent check-in: adds today's date if absent, never removes an existing check-in. */
export function markHabitCheckedIn<T extends HabitRecordShape>(
  habit: T,
  todayISO: string = toLocalISODate(),
): T {
  const existing = normalizeCompletedDates(habit.completedDates);
  if (existing.includes(todayISO)) {
    return deriveHabitState({ ...habit, completedDates: existing }, todayISO);
  }
  return deriveHabitState(
    {
      ...habit,
      completedDates: [...existing, todayISO].sort(),
    },
    todayISO,
  );
}

export function getHabitLast7DaysStatus(
  habit: Pick<HabitRecordShape, 'completedDates' | 'frequency'>,
  todayISO: string = toLocalISODate(),
): HabitDayStatus[] {
  const completedSet = new Set(normalizeCompletedDates(habit.completedDates));
  const days: HabitDayStatus[] = [];

  for (let offset = -6; offset <= 0; offset++) {
    const dateISO = addDaysToISO(todayISO, offset);
    const parsed = parseLocalISODate(dateISO);
    const dayLabel = parsed ? DAY_SHORT[parsed.getDay()] : '·';
    days.push({
      dateISO,
      dayLabel,
      isToday: offset === 0,
      completed: completedSet.has(dateISO),
      scheduled: isHabitScheduledOnDate(habit.frequency, dateISO),
    });
  }

  return days;
}

export function getHabitConsistencyRate(
  habit: Pick<HabitRecordShape, 'completedDates' | 'frequency'>,
  todayISO: string = toLocalISODate(),
): number {
  const days = getHabitLast7DaysStatus(habit, todayISO);
  const completedInWindow = days.filter(d => d.completed).length;
  if (completedInWindow === 0) return 0;

  const scheduledDays = days.filter(d => d.scheduled || d.completed).length;
  const denominator = Math.max(scheduledDays, 1);
  return Math.min(100, Math.round((completedInWindow / denominator) * 100));
}

export function getWeeklyMomentumDays(
  habits: Pick<HabitRecordShape, 'completedDates'>[],
  todayISO: string = toLocalISODate(),
): WeekMomentumDay[] {
  const parsedToday = parseLocalISODate(todayISO) || new Date();
  const jsDay = parsedToday.getDay(); // 0=Sun..6=Sat
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const mondayISO = addDaysToISO(todayISO, mondayOffset);
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const totalHabits = habits.length;
  const threshold = totalHabits > 0 ? Math.ceil(totalHabits / 2) : 1;

  return labels.map((label, idx) => {
    const dateISO = addDaysToISO(mondayISO, idx);
    const completedCount = habits.reduce((acc, h) => {
      const dates = normalizeCompletedDates(h.completedDates);
      return acc + (dates.includes(dateISO) ? 1 : 0);
    }, 0);

    return {
      dateISO,
      label,
      isToday: dateISO === todayISO,
      isPast: dateISO < todayISO,
      isFilled: totalHabits > 0 && completedCount >= threshold,
      completedCount,
    };
  });
}
