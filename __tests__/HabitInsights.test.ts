import {
  buildHabitInsightsReport,
  computeBestRecordedStreak,
} from '../src/Utils/habitInsights';
import {
  HabitRecordShape,
  hydrateStoredHabit,
} from '../src/Utils/habitUtils';

const makeHabit = (
  overrides: Partial<HabitRecordShape> & Pick<HabitRecordShape, 'id' | 'title'>,
): HabitRecordShape => {
  const createdAt = overrides.createdAt ?? '2026-10-01T08:00:00.000Z';
  const frequency = overrides.frequency ?? 'Daily';
  const createdISO = createdAt.slice(0, 10);
  return {
    category: 'morning',
    streak: 0,
    frequency,
    completed: false,
    timeOfDay: '08:00 AM',
    accentColor: '#4A7C59',
    completedDates: [],
    createdAt,
    scheduleHistory:
      overrides.scheduleHistory ?? [{ effectiveFrom: createdISO, frequency }],
    ...overrides,
  };
};

describe('Habit Insights Metrics Engine', () => {
  const todayISO = '2026-12-12'; // Saturday

  it('computes weighted All Habits completion rate rather than averaging percentages', () => {
    // Habit A: Daily, created 2026-12-06 (6 finished days Dec 6..11 + pending today Dec 12)
    // 6 of 6 completed = 100%
    const dailyHabit = makeHabit({
      id: 'h-daily',
      title: 'Hydrate',
      frequency: 'Daily',
      createdAt: '2026-12-06T08:00:00.000Z',
      completedDates: [
        '2026-12-06',
        '2026-12-07',
        '2026-12-08',
        '2026-12-09',
        '2026-12-10',
        '2026-12-11',
      ],
    });

    // Habit B: Weekends only, created 2026-12-06 (Sun Dec 6 was missed, Sat Dec 12 is pending today)
    // 0 of 1 completed = 0%
    const weekendHabit = makeHabit({
      id: 'h-weekend',
      title: 'Long Run',
      frequency: 'Weekends',
      createdAt: '2026-12-06T08:00:00.000Z',
      completedDates: [],
    });

    const report = buildHabitInsightsReport([dailyHabit, weekendHabit], {
      selectedHabitId: null,
      range: '7d',
      todayISO,
    });

    // Weighted: (6 + 0) / (6 + 1) = 6 / 7 = 86% (NOT (100% + 0%) / 2 = 50%)
    expect(report.completedScheduled).toBe(6);
    expect(report.eligibleScheduled).toBe(7);
    expect(report.ratePercent).toBe(86);
    expect(report.pendingTodayCount).toBe(2);
  });

  it('deduplicates repeated check-ins on the same local date and preserves off-schedule check-ins', () => {
    const weekdayHabit = makeHabit({
      id: 'h-weekdays',
      title: 'Deep Work',
      frequency: 'Weekdays',
      createdAt: '2026-12-07T08:00:00.000Z', // Monday
      completedDates: [
        '2026-12-07',
        '2026-12-07', // duplicate
        '2026-12-08',
        '2026-12-12', // Saturday (off-schedule!)
      ],
    });

    const report = buildHabitInsightsReport([weekdayHabit], {
      selectedHabitId: weekdayHabit.id,
      range: '7d',
      todayISO,
    });

    // Dec 7..11 are 5 weekdays; 2 completed (Dec 7, 8), 3 missed (Dec 9, 10, 11)
    // Dec 12 is Saturday (off-schedule check-in) -> excluded from rate, preserved in history
    expect(report.completedScheduled).toBe(2);
    expect(report.eligibleScheduled).toBe(5);
    expect(report.ratePercent).toBe(40);
    expect(report.offScheduleCheckIns).toBe(1);
    expect(
      report.history.some(
        h => h.dateISO === '2026-12-12' && h.status === 'off_schedule_completed',
      ),
    ).toBe(true);
  });

  it('keeps unchecked scheduled today Pending and out of rate, and includes today once completed', () => {
    const habitPending = makeHabit({
      id: 'h-1',
      title: 'Read',
      frequency: 'Daily',
      createdAt: '2026-12-10T08:00:00.000Z',
      completedDates: ['2026-12-10'], // Dec 11 missed, Dec 12 pending
    });

    const pendingReport = buildHabitInsightsReport([habitPending], {
      selectedHabitId: 'h-1',
      range: '7d',
      todayISO,
    });

    expect(pendingReport.completedScheduled).toBe(1);
    expect(pendingReport.eligibleScheduled).toBe(2); // Dec 10 + Dec 11
    expect(pendingReport.ratePercent).toBe(50);
    expect(pendingReport.pendingTodayCount).toBe(1);
    expect(pendingReport.missedCount).toBe(1);

    const habitDoneToday = {
      ...habitPending,
      completedDates: ['2026-12-10', '2026-12-12'],
    };

    const doneReport = buildHabitInsightsReport([habitDoneToday], {
      selectedHabitId: 'h-1',
      range: '7d',
      todayISO,
    });

    expect(doneReport.completedScheduled).toBe(2);
    expect(doneReport.eligibleScheduled).toBe(3); // Dec 10 + Dec 11 + Dec 12
    expect(doneReport.ratePercent).toBe(67);
    expect(doneReport.pendingTodayCount).toBe(0);
  });

  it('returns zero-denominator state when no scheduled occurrences are eligible', () => {
    const weekendHabit = makeHabit({
      id: 'h-wknd',
      title: 'Sunday Reset',
      frequency: 'Weekends',
      createdAt: '2026-12-12T08:00:00.000Z', // created today (Saturday), pending
      completedDates: [],
    });

    const report = buildHabitInsightsReport([weekendHabit], {
      selectedHabitId: weekendHabit.id,
      range: '7d',
      todayISO,
    });

    expect(report.eligibleScheduled).toBe(0);
    expect(report.ratePercent).toBeNull();
    expect(report.coverageStatus).toBe('no_scheduled');
  });

  it('handles legacy records without createdAt or scheduleHistory without fabricating missed days', () => {
    const legacy = hydrateStoredHabit(
      {
        id: 'legacy-1',
        title: 'Legacy Stretch',
        streak: 14, // legacy field that must NOT backfill dates
        completed: true, // legacy field that must NOT backfill dates
        frequency: 'Daily',
        completedDates: ['2026-12-01', '2026-12-05'],
      },
      todayISO,
    );

    const report = buildHabitInsightsReport([legacy], {
      selectedHabitId: 'legacy-1',
      range: '30d',
      todayISO,
    });

    expect(report.eligibleScheduled).toBe(0);
    expect(report.ratePercent).toBeNull();
    expect(report.coverageStatus).toBe('unavailable');
    expect(report.confirmedUnknownCheckIns).toBe(2);
    expect(
      report.history.filter(h => h.status === 'confirmed_unknown_schedule'),
    ).toHaveLength(2);
  });

  it('keeps confirmed check-ins visible and excludes unknown historical dates when a legacy habit has createdAt but no scheduleHistory', () => {
    const legacyWithCreatedAt: HabitRecordShape = {
      id: 'legacy-created',
      title: 'Legacy Morning Walk',
      category: 'morning',
      streak: 0,
      frequency: 'Daily',
      completed: false,
      timeOfDay: '08:00 AM',
      accentColor: '#4A7C59',
      createdAt: '2026-12-01T08:00:00.000Z',
      completedDates: ['2026-12-02', '2026-12-05'],
    };

    const report = buildHabitInsightsReport([legacyWithCreatedAt], {
      selectedHabitId: 'legacy-created',
      range: '30d',
      todayISO,
    });

    // Historical dates (Dec 1..11) have unknown schedule history -> excluded from missedCount & rate
    expect(report.missedCount).toBe(0);
    expect(report.eligibleScheduled).toBe(0); // Dec 12 is Pending today
    expect(report.pendingTodayCount).toBe(1);
    expect(report.confirmedUnknownCheckIns).toBe(2);
    expect(
      report.history.filter(h => h.status === 'confirmed_unknown_schedule'),
    ).toHaveLength(2);
  });

  it('respects prospective scheduleHistory changes without rewriting past days', () => {
    // Created Dec 7 on Weekends (no weekdays scheduled Dec 7..10),
    // then edited to Daily effective Dec 11.
    const editedHabit = makeHabit({
      id: 'h-edited',
      title: 'Journal',
      frequency: 'Daily',
      createdAt: '2026-12-07T08:00:00.000Z',
      scheduleHistory: [
        { effectiveFrom: '2026-12-07', frequency: 'Weekends' },
        { effectiveFrom: '2026-12-11', frequency: 'Daily' },
      ],
      completedDates: ['2026-12-11', '2026-12-12'],
    });

    const report = buildHabitInsightsReport([editedHabit], {
      selectedHabitId: editedHabit.id,
      range: '7d',
      todayISO,
    });

    // Dec 7..10 were unscheduled rest days under Weekends; Dec 11 & 12 are Daily and completed
    expect(report.completedScheduled).toBe(2);
    expect(report.eligibleScheduled).toBe(2);
    expect(report.missedCount).toBe(0);
    expect(report.ratePercent).toBe(100);
  });

  it('surfaces check-ins older than 7 days in 30 Days and All Time and updates consistently across ranges', () => {
    const habit = makeHabit({
      id: 'h-old',
      title: 'Meditation',
      frequency: 'Daily',
      createdAt: '2026-11-20T08:00:00.000Z',
      completedDates: ['2026-11-22', '2026-11-23', '2026-12-11'],
    });

    const report7d = buildHabitInsightsReport([habit], {
      selectedHabitId: habit.id,
      range: '7d',
      todayISO,
    });
    const report30d = buildHabitInsightsReport([habit], {
      selectedHabitId: habit.id,
      range: '30d',
      todayISO,
    });
    const reportAll = buildHabitInsightsReport([habit], {
      selectedHabitId: habit.id,
      range: 'all',
      todayISO,
    });

    expect(
      report7d.history.some(h => h.dateISO === '2026-11-22'),
    ).toBe(false);
    expect(
      report30d.history.some(
        h => h.dateISO === '2026-11-22' && h.status === 'completed',
      ),
    ).toBe(true);
    expect(
      reportAll.history.some(
        h => h.dateISO === '2026-11-22' && h.status === 'completed',
      ),
    ).toBe(true);
    expect(reportAll.comparison).toBeNull();
  });

  it('computes best recorded streak across rest days without breaking on unchecked today', () => {
    const weekdayHabit = makeHabit({
      id: 'h-streak',
      title: 'Focus',
      frequency: 'Weekdays',
      createdAt: '2026-12-01T08:00:00.000Z',
      // Thu Dec 3, Fri Dec 4, (Sat/Sun rest), Mon Dec 7, Tue Dec 8 => 4-day streak
      completedDates: ['2026-12-03', '2026-12-04', '2026-12-07', '2026-12-08'],
    });

    expect(computeBestRecordedStreak(weekdayHabit, todayISO)).toBe(4);
  });
});
