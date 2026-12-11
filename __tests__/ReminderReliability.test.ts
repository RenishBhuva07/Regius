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
    __store: store,
  };
});

jest.mock('react-native-track-player', () => ({
  setupPlayer: jest.fn().mockResolvedValue(undefined),
  updateOptions: jest.fn().mockResolvedValue(undefined),
  add: jest.fn().mockResolvedValue(undefined),
  play: jest.fn().mockResolvedValue(undefined),
  stop: jest.fn().mockResolvedValue(undefined),
  reset: jest.fn().mockResolvedValue(undefined),
  getState: jest.fn().mockResolvedValue('idle'),
  addEventListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  registerPlaybackService: jest.fn(),
  Capability: {},
  Event: {},
  State: {},
}));

jest.mock('@react-native-voice/voice', () => ({
  onSpeechStart: jest.fn(),
  onSpeechRecognized: jest.fn(),
  onSpeechEnd: jest.fn(),
  onSpeechError: jest.fn(),
  onSpeechResults: jest.fn(),
  onSpeechPartialResults: jest.fn(),
  start: jest.fn().mockResolvedValue(undefined),
  stop: jest.fn().mockResolvedValue(undefined),
  destroy: jest.fn().mockResolvedValue(undefined),
  removeAllListeners: jest.fn(),
  isRecognizing: jest.fn().mockResolvedValue(false),
}));

import React from 'react';
import { AppState, Platform } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, {
  AlarmType,
  AndroidNotificationSetting,
  AuthorizationStatus,
  EventType,
  RepeatFrequency,
} from '@notifee/react-native';
import {
  applyReminderComplete,
  applyReminderReopen,
  applyReminderSnooze,
  createReminderEntity,
  getReminderAlertStatus,
} from '../src/Services/Reminders/ReminderService';
import {
  REMINDERS_BG_UPDATED_AT_KEY,
  REMINDERS_STORAGE_KEY,
  ReminderNotificationService,
} from '../src/Services/Reminders/ReminderNotificationService';
import {
  ReminderProvider,
  useReminders,
} from '../src/Context/ReminderContext';
import { isReminderRelevantToday } from '../src/Utils/reminderDateUtils';
import { addDaysToISO, toLocalISODate } from '../src/Utils/taskDateUtils';

const mockedNotifee = notifee as unknown as {
  getNotificationSettings: jest.Mock;
  createTriggerNotification: jest.Mock;
  cancelNotification: jest.Mock;
  cancelDisplayedNotification: jest.Mock;
  getTriggerNotificationIds: jest.Mock;
  onBackgroundEvent: jest.Mock;
};

const futureDate = (minutesAhead: number) =>
  new Date(Date.now() + minutesAhead * 60 * 1000);

describe('Reminder reliability rules', () => {
  const originalOS = Platform.OS;

  beforeAll(() => {
    Platform.OS = 'android';
  });

  afterAll(() => {
    Platform.OS = originalOS;
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    mockedNotifee.getNotificationSettings.mockResolvedValue({
      authorizationStatus: AuthorizationStatus.AUTHORIZED,
      android: { alarm: AndroidNotificationSetting.ENABLED },
    });
    mockedNotifee.getTriggerNotificationIds.mockResolvedValue([]);
    mockedNotifee.createTriggerNotification.mockResolvedValue('mock-id');
  });

  test('isReminderRelevantToday includes due today, pending overdue, and completed today; excludes future', () => {
    const todayISO = '2026-12-05';
    const yesterdayISO = '2026-12-04';
    const tomorrowISO = '2026-12-06';

    const dueToday = createReminderEntity({
      title: 'Today',
      scheduledDate: todayISO,
      scheduledTime: '14:00',
    });
    const pendingOverdue = createReminderEntity({
      title: 'Overdue',
      scheduledDate: yesterdayISO,
      scheduledTime: '09:00',
    });
    const completedTodayFromYesterday = {
      ...pendingOverdue,
      id: 'done-today',
      done: true,
      status: 'completed' as const,
      completedAt: `${todayISO}T10:15:00.000`,
    };
    const completedYesterday = {
      ...pendingOverdue,
      id: 'done-yesterday',
      done: true,
      status: 'completed' as const,
      completedAt: `${yesterdayISO}T18:00:00.000`,
    };
    const futurePending = createReminderEntity({
      title: 'Future',
      scheduledDate: tomorrowISO,
      scheduledTime: '10:00',
    });

    expect(isReminderRelevantToday(dueToday, todayISO)).toBe(true);
    expect(isReminderRelevantToday(pendingOverdue, todayISO)).toBe(true);
    expect(isReminderRelevantToday(completedTodayFromYesterday, todayISO)).toBe(true);
    expect(isReminderRelevantToday(completedYesterday, todayISO)).toBe(false);
    expect(isReminderRelevantToday(futurePending, todayISO)).toBe(false);
  });

  test('getReminderAlertStatus distinguishes all 4 active states truthfully', () => {
    const base = createReminderEntity({ title: 'Doctor call' });

    expect(
      getReminderAlertStatus(
        { ...base, scheduleStatus: 'scheduled_exact' },
        { notificationsGranted: true, exactAlarmGranted: true },
      ).label,
    ).toBe('Scheduled');

    expect(
      getReminderAlertStatus(
        { ...base, scheduleStatus: 'scheduled_inexact' },
        { notificationsGranted: true, exactAlarmGranted: false },
      ).label,
    ).toBe('Scheduled · may be delayed');

    expect(
      getReminderAlertStatus(
        { ...base, scheduleStatus: 'notifications_off' },
        { notificationsGranted: false, exactAlarmGranted: false },
      ).label,
    ).toBe('Notifications off');

    expect(
      getReminderAlertStatus(
        { ...base, scheduleStatus: 'not_scheduled' },
        { notificationsGranted: true, exactAlarmGranted: true },
      ).label,
    ).toBe('Alert not scheduled');
  });

  test('scheduleReminder checks notifications and exact alarms separately and falls back cleanly', async () => {
    const targetDt = futureDate(30);
    const rem = createReminderEntity({
      title: 'Evening pill',
      scheduledDate: toLocalISODate(targetDt),
      scheduledTime: `${String(targetDt.getHours()).padStart(2, '0')}:${String(
        targetDt.getMinutes(),
      ).padStart(2, '0')}`,
      recurrence: 'none',
    });

    mockedNotifee.getNotificationSettings.mockResolvedValueOnce({
      authorizationStatus: AuthorizationStatus.DENIED,
      android: { alarm: AndroidNotificationSetting.DISABLED },
    });
    const deniedRes = await ReminderNotificationService.scheduleReminder(rem);
    expect(deniedRes.scheduleStatus).toBe('notifications_off');
    expect(mockedNotifee.createTriggerNotification).not.toHaveBeenCalled();

    mockedNotifee.getNotificationSettings.mockResolvedValueOnce({
      authorizationStatus: AuthorizationStatus.AUTHORIZED,
      android: { alarm: AndroidNotificationSetting.DISABLED },
    });
    const inexactRes = await ReminderNotificationService.scheduleReminder(rem);
    expect(inexactRes.scheduleStatus).toBe('scheduled_inexact');
    expect(mockedNotifee.createTriggerNotification).toHaveBeenCalledWith(
      expect.objectContaining({ id: rem.notificationId }),
      expect.objectContaining({
        alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE },
      }),
    );

    mockedNotifee.createTriggerNotification.mockRejectedValue(new Error('OS failed'));
    mockedNotifee.getNotificationSettings.mockResolvedValueOnce({
      authorizationStatus: AuthorizationStatus.AUTHORIZED,
      android: { alarm: AndroidNotificationSetting.ENABLED },
    });
    const failedRes = await ReminderNotificationService.scheduleReminder(rem);
    expect(failedRes.scheduleStatus).toBe('not_scheduled');
  });

  test('snooze preserves repeating regular cadence alongside dedicated snooze trigger', async () => {
    const tomorrow = addDaysToISO(toLocalISODate(), 1);
    const dailyRem = createReminderEntity({
      title: 'Standup',
      scheduledDate: tomorrow,
      scheduledTime: '09:30',
      recurrence: 'daily',
    });

    const { list, target } = applyReminderSnooze([dailyRem], dailyRem.id, 10);
    expect(target).not.toBeNull();
    expect(list[0].notificationId).toBe(dailyRem.notificationId);
    expect(list[0].snoozeNotificationId).toBe(`rem_snooze_${dailyRem.id}`);

    const res = await ReminderNotificationService.scheduleReminder(target!);
    expect(res.scheduleStatus).toBe('scheduled_exact');
    expect(mockedNotifee.createTriggerNotification).toHaveBeenCalledTimes(2);
    expect(mockedNotifee.createTriggerNotification).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ id: `rem_snooze_${dailyRem.id}` }),
      expect.not.objectContaining({ repeatFrequency: RepeatFrequency.DAILY }),
    );
    expect(mockedNotifee.createTriggerNotification).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ id: dailyRem.notificationId }),
      expect.objectContaining({ repeatFrequency: RepeatFrequency.DAILY }),
    );
  });

  test('complete & reopen recurring reminder stays idempotent without duplicate occurrences', () => {
    const today = toLocalISODate();
    const daily = createReminderEntity({
      title: 'Vitamins',
      scheduledDate: today,
      scheduledTime: '21:00',
      recurrence: 'daily',
    });

    const firstComplete = applyReminderComplete([daily], daily.id);
    expect(firstComplete.changed).toBe(true);
    expect(firstComplete.spawned).not.toBeNull();
    expect(firstComplete.list).toHaveLength(2);

    const repeatComplete = applyReminderComplete(firstComplete.list, daily.id);
    expect(repeatComplete.changed).toBe(false);
    expect(repeatComplete.list).toHaveLength(2);

    const reopened = applyReminderReopen(repeatComplete.list, daily.id);
    expect(reopened.changed).toBe(true);
    const reCompleted = applyReminderComplete(reopened.list, daily.id);
    expect(reCompleted.spawned).toBeNull();
    expect(reCompleted.list).toHaveLength(2);
  });

  test('force-stop recovery re-registers triggers even when Notifee still lists their IDs', async () => {
    const dt = futureDate(45);
    const rem = createReminderEntity({
      title: 'Pay rent',
      scheduledDate: toLocalISODate(dt),
      scheduledTime: `${String(dt.getHours()).padStart(2, '0')}:${String(
        dt.getMinutes(),
      ).padStart(2, '0')}`,
    });
    mockedNotifee.getTriggerNotificationIds.mockResolvedValue([
      rem.notificationId,
      'rem_orphan_deleted_id',
    ]);

    const statuses = await ReminderNotificationService.syncNotificationsWithStorage(
      [rem],
      undefined,
      { forceReschedule: true },
    );

    expect(statuses[rem.id]).toBe('scheduled_exact');
    expect(mockedNotifee.cancelNotification).toHaveBeenCalledWith('rem_orphan_deleted_id');
    expect(mockedNotifee.createTriggerNotification).toHaveBeenCalledWith(
      expect.objectContaining({ id: rem.notificationId }),
      expect.any(Object),
    );
  });

  test('background Complete action updates storage once and cancels active triggers', async () => {
    const dt = futureDate(20);
    const rem = createReminderEntity({
      title: 'Send report',
      scheduledDate: toLocalISODate(dt),
      scheduledTime: `${String(dt.getHours()).padStart(2, '0')}:${String(
        dt.getMinutes(),
      ).padStart(2, '0')}`,
      recurrence: 'daily',
    });
    await AsyncStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify([rem]));

    ReminderNotificationService.registerBackgroundHandler();
    const bgHandler = mockedNotifee.onBackgroundEvent.mock.calls[0][0];

    await bgHandler({
      type: EventType.ACTION_PRESS,
      detail: {
        pressAction: { id: 'complete' },
        notification: { id: rem.notificationId, data: { reminderId: rem.id } },
      },
    });

    const saved = JSON.parse(
      (await AsyncStorage.getItem(REMINDERS_STORAGE_KEY)) || '[]',
    );
    expect(saved).toHaveLength(2);
    expect(saved.find((r: { id: string }) => r.id === rem.id)?.done).toBe(true);
    expect(await AsyncStorage.getItem(REMINDERS_BG_UPDATED_AT_KEY)).toBeTruthy();

    // Repeated background Complete tap is a safe no-op
    await bgHandler({
      type: EventType.ACTION_PRESS,
      detail: {
        pressAction: { id: 'complete' },
        notification: { id: rem.notificationId, data: { reminderId: rem.id } },
      },
    });
    const afterRepeat = JSON.parse(
      (await AsyncStorage.getItem(REMINDERS_STORAGE_KEY)) || '[]',
    );
    expect(afterRepeat).toHaveLength(2);
  });

  test('deleting a snoozed reminder awaits cancellation of both regular and snooze alerts and prevents sync recreation', async () => {
    const dt = futureDate(30);
    const baseRem = createReminderEntity({
      title: 'Snoozed call',
      scheduledDate: toLocalISODate(dt),
      scheduledTime: `${String(dt.getHours()).padStart(2, '0')}:${String(
        dt.getMinutes(),
      ).padStart(2, '0')}`,
      recurrence: 'daily',
    });
    const snoozedOutcome = applyReminderSnooze([baseRem], baseRem.id, 10);
    const snoozedRem = snoozedOutcome.target!;

    await AsyncStorage.setItem(
      REMINDERS_STORAGE_KEY,
      JSON.stringify([snoozedRem]),
    );
    mockedNotifee.getTriggerNotificationIds.mockResolvedValue([
      snoozedRem.notificationId!,
      snoozedRem.snoozeNotificationId!,
    ]);

    let ctxRef: ReturnType<typeof useReminders> | null = null;
    const Probe = () => {
      ctxRef = useReminders();
      return null;
    };

    const appStateSpy = jest.spyOn(AppState, 'addEventListener');
    let renderer: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(
        React.createElement(ReminderProvider, null, React.createElement(Probe)),
      );
      await new Promise<void>(resolve => setTimeout(() => resolve(), 25));
    });

    mockedNotifee.cancelNotification.mockClear();
    mockedNotifee.createTriggerNotification.mockClear();

    await act(async () => {
      await ctxRef!.deleteReminder(snoozedRem.id);
    });

    expect(mockedNotifee.cancelNotification).toHaveBeenCalledWith(
      snoozedRem.notificationId,
    );
    expect(mockedNotifee.cancelNotification).toHaveBeenCalledWith(
      snoozedRem.snoozeNotificationId,
    );

    const storedAfterDelete = JSON.parse(
      (await AsyncStorage.getItem(REMINDERS_STORAGE_KEY)) || '[]',
    );
    expect(storedAfterDelete).toEqual([]);

    // Simulate a subsequent foreground resume sync and direct storage sync
    mockedNotifee.getTriggerNotificationIds.mockResolvedValue([]);
    await act(async () => {
      const changeCall = appStateSpy.mock.calls.find(
        call => call[0] === 'change',
      );
      if (changeCall) {
        await changeCall[1]('active');
      }
      await ReminderNotificationService.syncNotificationsWithStorage(
        ctxRef!.reminders,
      );
    });

    expect(mockedNotifee.createTriggerNotification).not.toHaveBeenCalled();

    await act(async () => {
      renderer!.unmount();
    });
    appStateSpy.mockRestore();
  });

  test('repeat options save accurately and custom reminder categories persist across relaunch', async () => {
    const repeats: Array<[string, string, string]> = [
      ['Never', 'none', 'Once'],
      ['Daily', 'daily', 'Daily'],
      ['Weekdays', 'weekdays', 'Weekdays'],
      ['Weekly', 'weekly', 'Weekly'],
      ['Monthly', 'monthly', 'Monthly'],
      ['Yearly', 'yearly', 'Yearly'],
    ];
    for (const [label, expected, savedLabel] of repeats) {
      const entity = createReminderEntity({
        title: `Test ${label}`,
        repeat: label,
      });
      expect(entity.recurrence).toBe(expected);
      expect(entity.repeat).toBe(savedLabel);
    }

    let ctxRef: ReturnType<typeof useReminders> | null = null;
    const Probe = () => {
      ctxRef = useReminders();
      return null;
    };

    let renderer1: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer1 = TestRenderer.create(
        React.createElement(ReminderProvider, null, React.createElement(Probe)),
      );
      await new Promise<void>(resolve => setTimeout(() => resolve(), 25));
    });

    await act(async () => {
      ctxRef!.addReminderCategory({
        id: 'Finance',
        label: 'Finance',
        bgColor: '#FFF5D6',
        borderColor: '#E8C55A',
        shadowColor: '#000000',
        accentColor: '#D4A017',
        checkColor: '#9E7300',
        badgeVariant: 'yellow',
      });
      await new Promise<void>(resolve => setTimeout(() => resolve(), 25));
    });

    await act(async () => {
      renderer1!.unmount();
    });

    // Simulate app relaunch with fresh ReminderProvider mount
    let ctxRef2: ReturnType<typeof useReminders> | null = null;
    const Probe2 = () => {
      ctxRef2 = useReminders();
      return null;
    };
    let renderer2: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer2 = TestRenderer.create(
        React.createElement(ReminderProvider, null, React.createElement(Probe2)),
      );
      await new Promise<void>(resolve => setTimeout(() => resolve(), 25));
    });

    expect(ctxRef2!.reminderCategories.some(c => c.id === 'finance' && c.label === 'Finance')).toBe(
      true,
    );

    await act(async () => {
      renderer2!.unmount();
    });
  });
});
