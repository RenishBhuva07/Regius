jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    getItem: jest.fn(async (key: string) => store.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      store.delete(key);
    }),
    clear: jest.fn(async () => {
      store.clear();
    }),
  };
});

jest.mock('../src/Services/Reminders/ReminderVoiceScriptService', () => ({
  ReminderVoiceScriptService: {
    invalidateNameCache: jest.fn(),
  },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../src/Context/TaskReminderContext';
import { Reminder } from '../src/Services/Reminders/types';
import { HabitRecordShape } from '../src/Utils/habitUtils';
import { buildHabitInsightsReport } from '../src/Utils/habitInsights';
import {
  buildActivityTotalsSummary,
  buildReminderInsightsReport,
  buildTaskInsightsReport,
  buildTodayActivitySummary,
} from '../src/Utils/regiusInsights';
import {
  MILESTONE_START,
  MILESTONE_TIERS,
} from '../src/Services/Milestone/MilestoneService';
import {
  loadProfileData,
  saveProfileData,
  saveProfileWithPhoto,
} from '../src/Utils/profileStorage';
import { ProfilePhotoService } from '../src/Services/Profile/ProfilePhotoService';

describe('Profile Storage & Regius Insights', () => {
  const todayISO = '2026-12-12'; // Saturday

  beforeEach(async () => {
    await (AsyncStorage as any).clear();
  });

  it('loads empty profile strings instead of demo fallbacks when storage is empty', async () => {
    const empty = await loadProfileData();
    expect(empty).toEqual({ name: '', email: '', bio: '', role: '' });

    await saveProfileData({
      name: '  Renish Bhuva  ',
      email: ' renish@example.com ',
      bio: ' Builder ',
      role: ' Founder ',
    });
    const saved = await loadProfileData();
    expect(saved).toEqual({
      name: 'Renish Bhuva',
      email: 'renish@example.com',
      bio: 'Builder',
      role: 'Founder',
    });
  });

  it('handles fresh empty data with explicit "None due today" / "None scheduled today" labels', () => {
    const summary = buildTodayActivitySummary([], [], [], todayISO);
    expect(summary.tasks.emptyLabel).toBe('None due today');
    expect(summary.reminders.emptyLabel).toBe('None scheduled today');
    expect(summary.habits.emptyLabel).toBe('None scheduled today');
  });

  it('aligns Today Activity with Insights Today tab and keeps overdue counts separate', () => {
    const tasks: Task[] = [
      {
        id: 't-1',
        label: 'Due today done',
        iconType: 'mail',
        done: true,
        dueDate: todayISO,
        completedAt: '2026-12-12T10:00:00.000Z',
        recurrence: 'none',
      },
      {
        id: 't-2',
        label: 'Overdue task',
        iconType: 'mail',
        done: false,
        dueDate: '2026-12-10',
        completedAt: null,
        recurrence: 'none',
      },
    ];

    const reminders: Reminder[] = [
      {
        id: 'r-1',
        title: 'Morning pill',
        scheduledDate: todayISO,
        scheduledTime: '09:00',
        time: '09:00 AM',
        date: 'Today',
        category: 'health',
        recurrence: 'none',
        repeat: 'Once',
        done: true,
        status: 'completed',
        remindBeforeMinutes: 0,
        urgentAlarm: false,
        voiceNudge: false,
        createdAt: '2026-12-12T07:00:00.000Z',
        completedAt: '2026-12-12T09:05:00.000Z',
      },
    ];

    const habits: HabitRecordShape[] = [
      {
        id: 'h-1',
        title: 'Weekend Run',
        category: 'morning',
        streak: 1,
        frequency: 'Weekends',
        completed: true,
        timeOfDay: '07:00 AM',
        accentColor: '#4A7C59',
        completedDates: [todayISO],
        createdAt: '2026-12-01T07:00:00.000Z',
      },
      {
        id: 'h-2',
        title: 'Weekday Focus',
        category: 'mindful',
        streak: 0,
        frequency: 'Weekdays',
        completed: false,
        timeOfDay: '09:00 AM',
        accentColor: '#7C6CE0',
        completedDates: [],
        createdAt: '2026-12-01T07:00:00.000Z',
      },
    ];

    const todaySummary = buildTodayActivitySummary(
      tasks,
      reminders,
      habits,
      todayISO,
    );
    expect(todaySummary.tasks.completed).toBe(1);
    expect(todaySummary.tasks.total).toBe(1);
    expect(todaySummary.tasks.overdueCount).toBe(1);
    expect(todaySummary.tasks.scopeLabel).toBe('Due today (Today view)');

    const taskTodayReport = buildTaskInsightsReport(tasks, 'today', todayISO);
    expect(taskTodayReport.dueCohortCompleted).toBe(todaySummary.tasks.completed);
    expect(taskTodayReport.dueCohortTotal).toBe(todaySummary.tasks.total);

    expect(todaySummary.reminders.completed).toBe(1);
    expect(todaySummary.reminders.total).toBe(1);
    const reminderTodayReport = buildReminderInsightsReport(
      reminders,
      'today',
      todayISO,
    );
    expect(reminderTodayReport.cohortCompleted).toBe(
      todaySummary.reminders.completed,
    );
    expect(reminderTodayReport.cohortTotal).toBe(todaySummary.reminders.total);

    // Saturday: only Weekend Run is scheduled today (Weekday Focus is unscheduled)
    expect(todaySummary.habits.completed).toBe(1);
    expect(todaySummary.habits.total).toBe(1);

    const habitTodayReport = buildHabitInsightsReport(habits, {
      range: 'today',
      todayISO,
    });
    expect(habitTodayReport.completedScheduled).toBe(
      todaySummary.habits.completed,
    );
    expect(habitTodayReport.eligibleScheduled).toBe(todaySummary.habits.total);
  });

  it('keeps undated task completions outside due-date rate and tracks on-time vs late', () => {
    const tasks: Task[] = [
      {
        id: 't-ontime',
        label: 'On time',
        iconType: 'mail',
        done: true,
        dueDate: '2026-12-10',
        completedAt: '2026-12-10T11:00:00.000Z',
        recurrence: 'daily',
      },
      {
        id: 't-late',
        label: 'Late',
        iconType: 'mail',
        done: true,
        dueDate: '2026-12-09',
        completedAt: '2026-12-11T11:00:00.000Z',
        recurrence: 'none',
      },
      {
        id: 't-undated',
        label: 'Anytime done',
        iconType: 'mail',
        done: true,
        dueDate: null,
        completedAt: '2026-12-11T12:00:00.000Z',
        recurrence: 'none',
      },
    ];

    const report = buildTaskInsightsReport(tasks, '30d', todayISO);
    expect(report.dueCohortTotal).toBe(2);
    expect(report.dueCohortCompleted).toBe(2);
    expect(report.dueCompletionRate).toBe(100);
    expect(report.onTimeCount).toBe(1);
    expect(report.lateCount).toBe(1);
    expect(report.undatedCompletedInRange).toBe(1);
    expect(report.recurringCompletedInRange).toBe(1);
    expect(report.completedInRange).toBe(3);
  });

  it('evaluates rescheduled and snoozed reminders without reconstructing prior schedules', () => {
    const reminders: Reminder[] = [
      {
        id: 'r-overdue',
        title: 'Tax doc',
        scheduledDate: '2026-12-10',
        scheduledTime: '10:00',
        time: '10:00 AM',
        date: 'Dec 10',
        category: 'work',
        recurrence: 'none',
        repeat: 'Once',
        done: false,
        status: 'overdue',
        snoozedUntil: '2026-12-12T15:00:00.000Z',
        remindBeforeMinutes: 15,
        urgentAlarm: false,
        voiceNudge: false,
        createdAt: '2026-12-08T10:00:00.000Z',
      },
      {
        id: 'r-done',
        title: 'Call bank',
        scheduledDate: '2026-12-11',
        scheduledTime: '14:00',
        time: '02:00 PM',
        date: 'Yesterday',
        category: 'daily',
        recurrence: 'none',
        repeat: 'Once',
        done: true,
        status: 'completed',
        remindBeforeMinutes: 0,
        urgentAlarm: false,
        voiceNudge: false,
        createdAt: '2026-12-10T10:00:00.000Z',
        completedAt: '2026-12-11T14:10:00.000Z',
      },
    ];

    const report = buildReminderInsightsReport(reminders, '30d', todayISO);
    expect(report.cohortTotal).toBe(2);
    expect(report.cohortCompleted).toBe(1);
    expect(report.cohortCompletionRate).toBe(50);
    expect(report.overdueCount).toBe(1);
    expect(report.snoozedActiveCount).toBe(1);
  });

  it('computes lightweight ActivityTotals for empty, unhydrated, undated, snoozed, and multi-habit check-in states', () => {
    const unhydrated = buildActivityTotalsSummary([], [], [], {
      isTasksHydrated: false,
      isRemindersHydrated: false,
    });
    expect(unhydrated.tasks.isHydrated).toBe(false);
    expect(unhydrated.reminders.isHydrated).toBe(false);
    expect(unhydrated.habits.isHydrated).toBe(false);

    const zeroHydrated = buildActivityTotalsSummary([], [], [], {
      isTasksHydrated: true,
      isRemindersHydrated: true,
    });
    expect(zeroHydrated.tasks.count).toBe(0);
    expect(zeroHydrated.reminders.count).toBe(0);
    expect(zeroHydrated.habits.count).toBe(0);

    const tasks: Task[] = [
      {
        id: 't-undated',
        label: 'Undated done',
        iconType: 'mail',
        done: true,
        dueDate: null,
        completedAt: '2026-12-11T10:00:00.000Z',
        recurrence: 'none',
      },
      {
        id: 't-legacy',
        label: 'Legacy done without timestamp',
        iconType: 'mail',
        done: true,
        dueDate: null,
        completedAt: null,
        recurrence: 'none',
      },
      {
        id: 't-open',
        label: 'Open',
        iconType: 'mail',
        done: false,
        dueDate: todayISO,
        completedAt: null,
        recurrence: 'none',
      },
    ];

    const reminders: Reminder[] = [
      {
        id: 'r-done',
        title: 'Done',
        scheduledDate: '2026-12-11',
        scheduledTime: '09:00',
        time: '09:00 AM',
        date: 'Dec 11',
        category: 'daily',
        recurrence: 'none',
        repeat: 'Once',
        done: true,
        status: 'completed',
        remindBeforeMinutes: 0,
        urgentAlarm: false,
        voiceNudge: false,
        createdAt: '2026-12-11T08:00:00.000Z',
        completedAt: '2026-12-11T09:00:00.000Z',
      },
      {
        id: 'r-snoozed',
        title: 'Snoozed',
        scheduledDate: todayISO,
        scheduledTime: '10:00',
        time: '10:00 AM',
        date: 'Today',
        category: 'daily',
        recurrence: 'none',
        repeat: 'Once',
        done: false,
        status: 'pending',
        snoozedUntil: '2026-12-12T15:00:00.000Z',
        remindBeforeMinutes: 0,
        urgentAlarm: false,
        voiceNudge: false,
        createdAt: '2026-12-12T08:00:00.000Z',
      },
    ];

    const habits: HabitRecordShape[] = [
      {
        id: 'h-a',
        title: 'Habit A',
        category: 'morning',
        streak: 2,
        frequency: 'Daily',
        completed: true,
        timeOfDay: '07:00 AM',
        accentColor: '#4A7C59',
        completedDates: ['2026-12-10', '2026-12-10', '2026-12-11'], // duplicate Dec 10 counts once -> 2
      },
      {
        id: 'h-b',
        title: 'Habit B',
        category: 'evening',
        streak: 1,
        frequency: 'Daily',
        completed: true,
        timeOfDay: '08:00 PM',
        accentColor: '#7C6CE0',
        completedDates: ['2026-12-11', '2026-12-12'], // Dec 11 counts for Habit B too -> 2
      },
    ];

    const totals = buildActivityTotalsSummary(tasks, reminders, habits, {
      isTasksHydrated: true,
      isRemindersHydrated: true,
    });
    expect(totals.tasks.count).toBe(2);
    expect(totals.reminders.count).toBe(1);
    expect(totals.habits.count).toBe(4);
    expect(totals.habits.habitCount).toBe(2);

    // All Time Task Insights matches savedCompletedTotal (2) while flagging the 1 missing completion date
    const allTimeTasks = buildTaskInsightsReport(tasks, 'all', todayISO);
    expect(allTimeTasks.savedCompletedTotal).toBe(2);
    expect(allTimeTasks.completedInRange).toBe(1);
    expect(allTimeTasks.missingCompletionDateCount).toBe(1);
  });

  it('derives 7 milestone levels excluding Start', () => {
    expect(MILESTONE_START.level).toBe(0);
    expect(MILESTONE_TIERS).toHaveLength(7);
    expect(MILESTONE_TIERS[MILESTONE_TIERS.length - 1].level).toBe(7);
  });

  describe('Profile Photo Persistence', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('commits staged photo, replaces it, and removes it with proper cleanup', async () => {
      const commitSpy = jest
        .spyOn(ProfilePhotoService, 'commitPhoto')
        .mockResolvedValueOnce({
          fileName: 'avatar_1.jpg',
          uri: 'file:///durable/avatar_1.jpg',
        })
        .mockResolvedValueOnce({
          fileName: 'avatar_2.jpg',
          uri: 'file:///durable/avatar_2.jpg',
        });
      const resolveSpy = jest
        .spyOn(ProfilePhotoService, 'resolvePhotoUri')
        .mockImplementation(async ref =>
          ref ? `file:///durable/${ref}` : null,
        );
      const deleteSpy = jest
        .spyOn(ProfilePhotoService, 'deleteFile')
        .mockResolvedValue(undefined);

      // 1. First selection for existing profile (photo-only update)
      await saveProfileData({
        name: 'Renish Bhuva',
        email: 'renish@example.com',
        bio: 'Builder',
        role: 'Founder',
      });

      const savedFirst = await saveProfileWithPhoto({
        name: 'Renish Bhuva',
        email: 'renish@example.com',
        bio: 'Builder',
        role: 'Founder',
        pendingStagedUri: 'file:///tmp/stage_1.jpg',
      });

      expect(commitSpy).toHaveBeenCalledWith('file:///tmp/stage_1.jpg');
      expect(deleteSpy).toHaveBeenCalledWith('file:///tmp/stage_1.jpg');
      expect(savedFirst.photoRef).toBe('avatar_1.jpg');
      expect(savedFirst.photoUri).toBe('file:///durable/avatar_1.jpg');

      const loadedAfterFirst = await loadProfileData();
      expect(loadedAfterFirst.photoRef).toBe('avatar_1.jpg');
      expect(loadedAfterFirst.photoUri).toBe('file:///durable/avatar_1.jpg');

      // 2. Replacement cleans up staged temp file AND superseded durable file
      const savedSecond = await saveProfileWithPhoto({
        name: 'Renish Bhuva',
        email: 'renish@example.com',
        bio: 'Builder',
        role: 'Founder',
        previousPhotoRef: savedFirst.photoRef,
        pendingStagedUri: 'file:///tmp/stage_2.jpg',
      });

      expect(savedSecond.photoRef).toBe('avatar_2.jpg');
      expect(deleteSpy).toHaveBeenCalledWith('file:///tmp/stage_2.jpg');
      expect(deleteSpy).toHaveBeenCalledWith('avatar_1.jpg');

      // 3. Removal clears photoRef and deletes previous durable file
      const savedRemoved = await saveProfileWithPhoto({
        name: 'Renish Bhuva',
        email: 'renish@example.com',
        bio: 'Builder',
        role: 'Founder',
        previousPhotoRef: savedSecond.photoRef,
        removePhoto: true,
      });

      expect(savedRemoved.photoRef).toBeUndefined();
      expect(savedRemoved.photoUri).toBeUndefined();
      expect(deleteSpy).toHaveBeenCalledWith('avatar_2.jpg');

      const loadedAfterRemove = await loadProfileData();
      expect(loadedAfterRemove).toEqual({
        name: 'Renish Bhuva',
        email: 'renish@example.com',
        bio: 'Builder',
        role: 'Founder',
      });
      expect(resolveSpy).toHaveBeenCalled();
    });

    it('preserves previous saved photo and cleans up orphaned file if AsyncStorage save fails', async () => {
      jest.spyOn(ProfilePhotoService, 'resolvePhotoUri').mockResolvedValue(
        'file:///durable/avatar_old.jpg',
      );
      await saveProfileData({
        name: 'Renish Bhuva',
        email: '',
        bio: '',
        role: '',
        photoRef: 'avatar_old.jpg',
      });

      jest.spyOn(ProfilePhotoService, 'commitPhoto').mockResolvedValue({
        fileName: 'avatar_new_orphan.jpg',
        uri: 'file:///durable/avatar_new_orphan.jpg',
      });
      const deleteSpy = jest
        .spyOn(ProfilePhotoService, 'deleteFile')
        .mockResolvedValue(undefined);
      const setItemSpy = jest
        .spyOn(AsyncStorage, 'setItem')
        .mockRejectedValueOnce(new Error('Disk full'));

      await expect(
        saveProfileWithPhoto({
          name: 'Renish Bhuva',
          email: '',
          bio: '',
          role: '',
          previousPhotoRef: 'avatar_old.jpg',
          pendingStagedUri: 'file:///tmp/stage_fail.jpg',
        }),
      ).rejects.toThrow('Disk full');

      expect(setItemSpy).toHaveBeenCalled();
      expect(deleteSpy).toHaveBeenCalledWith('avatar_new_orphan.jpg');
      expect(deleteSpy).not.toHaveBeenCalledWith('avatar_old.jpg');

      const reloaded = await loadProfileData();
      expect(reloaded.photoRef).toBe('avatar_old.jpg');
      expect(reloaded.photoUri).toBe('file:///durable/avatar_old.jpg');
    });

    it('falls back gracefully when saved photo file is missing on disk', async () => {
      jest
        .spyOn(ProfilePhotoService, 'resolvePhotoUri')
        .mockResolvedValueOnce('file:///durable/avatar_ok.jpg')
        .mockResolvedValueOnce(null);

      await saveProfileData({
        name: 'Renish Bhuva',
        email: '',
        bio: '',
        role: '',
        photoRef: 'avatar_missing.jpg',
      });

      const loaded = await loadProfileData();
      expect(loaded.photoRef).toBe('avatar_missing.jpg');
      expect(loaded.photoUri).toBeUndefined();
    });
  });
});
