import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, {
  AlarmType,
  AndroidCategory,
  AndroidImportance,
  AndroidNotificationSetting,
  AuthorizationStatus,
  Event,
  EventType,
  RepeatFrequency,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import { Reminder, ReminderScheduleStatus } from './types';
import {
  format24hTo12h,
  getEffectiveFireTimestamp,
  getNextReminderDateISO,
  getRegularFireTimestamp,
} from '../../Utils/reminderDateUtils';
import {
  applyReminderComplete,
  applyReminderSnooze,
  buildNotificationId,
  buildSnoozeNotificationId,
} from './ReminderService';

export const REMINDERS_STORAGE_KEY = '@regius_reminders_v2';
export const NOTIFICATION_PERMISSION_ASKED_KEY = '@regius_notif_asked_v1';
export const REMINDERS_BG_UPDATED_AT_KEY = '@regius_reminders_bg_updated_at_v1';

const CHANNEL_DEFAULT = 'regius_reminders';
const CHANNEL_URGENT = 'regius_reminders_urgent';
const IOS_CATEGORY_REMINDER = 'REMINDER_ACTIONS';

export type NotificationPermissionStatus =
  | 'enabled'
  | 'disabled'
  | 'provisional'
  | 'not_configured';

export interface ReminderPermissionState {
  notificationsGranted: boolean;
  exactAlarmGranted: boolean;
  notificationStatus?: NotificationPermissionStatus;
}

export interface ScheduleReminderResult {
  notificationId?: string;
  snoozeNotificationId?: string | null;
  scheduleStatus: ReminderScheduleStatus;
}

export interface SyncNotificationsOptions {
  /** Re-registers existing trigger IDs with Android AlarmManager (required after force-stop). */
  forceReschedule?: boolean;
}

export interface ForegroundNotificationCallbacks {
  onDelivered?: (reminderId: string, title: string, body?: string) => void;
  onPressReminder?: (reminderId: string) => void;
  onActionComplete?: (reminderId: string) => void;
  onActionSnooze?: (reminderId: string, minutes: number) => void;
}

let storageOpQueue: Promise<unknown> = Promise.resolve();

/** Serializes AsyncStorage reminder reads/writes across foreground and background handlers. */
export function enqueueReminderStorageOp<T>(op: () => Promise<T>): Promise<T> {
  const next = storageOpQueue.then(op, op);
  storageOpQueue = next.catch(() => undefined);
  return next;
}

function resolveRepeatFrequency(
  recurrence: Reminder['recurrence'],
): RepeatFrequency | undefined {
  if (recurrence === 'daily') return RepeatFrequency.DAILY;
  if (recurrence === 'weekly') return RepeatFrequency.WEEKLY;
  return undefined;
}

function getNextRegularRecurringFireDate(
  reminder: Reminder,
  now: Date = new Date(),
): Date | null {
  if (!reminder.recurrence || reminder.recurrence === 'none') {
    return null;
  }
  const regularDate = getRegularFireTimestamp(reminder);
  if (regularDate && regularDate.getTime() > now.getTime()) {
    return regularDate;
  }
  const nextDateISO = getNextReminderDateISO(
    reminder.scheduledDate,
    reminder.recurrence,
    now,
  );
  if (!nextDateISO || nextDateISO === reminder.scheduledDate) {
    return null;
  }
  const nextDate = getRegularFireTimestamp({
    scheduledDate: nextDateISO,
    scheduledTime: reminder.scheduledTime,
    remindBeforeMinutes: reminder.remindBeforeMinutes,
  });
  return nextDate && nextDate.getTime() > now.getTime() ? nextDate : null;
}

class ReminderNotificationServiceImpl {
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    try {
      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: CHANNEL_DEFAULT,
          name: 'Reminders',
          description: 'Scheduled reminder alerts and gentle nudges',
          importance: AndroidImportance.HIGH,
          sound: 'default',
          vibration: true,
        });

        await notifee.createChannel({
          id: CHANNEL_URGENT,
          name: 'High Priority Reminders',
          description: 'High-priority time-sensitive alerts',
          importance: AndroidImportance.HIGH,
          sound: 'default',
          vibration: true,
          vibrationPattern: [300, 500, 300, 500],
        });
      }

      if (Platform.OS === 'ios') {
        await notifee.setNotificationCategories([
          {
            id: IOS_CATEGORY_REMINDER,
            actions: [
              { id: 'complete', title: 'Complete' },
              { id: 'snooze', title: 'Snooze 10m' },
            ],
          },
        ]);
      }
      this.initialized = true;
    } catch {
      // Safe no-op in environments without native Notifee bridge (e.g. Jest)
    }
  }

  async getPermissionState(): Promise<ReminderPermissionState> {
    try {
      const settings = await notifee.getNotificationSettings();
      const notificationsGranted =
        settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
        settings.authorizationStatus === AuthorizationStatus.PROVISIONAL;

      const notificationStatus: NotificationPermissionStatus =
        settings.authorizationStatus === AuthorizationStatus.AUTHORIZED
          ? 'enabled'
          : settings.authorizationStatus === AuthorizationStatus.PROVISIONAL
          ? 'provisional'
          : settings.authorizationStatus === AuthorizationStatus.NOT_DETERMINED
          ? 'not_configured'
          : 'disabled';

      let exactAlarmGranted = Platform.OS !== 'android';
      if (Platform.OS === 'android') {
        // Notifee exposes exact alarm access via android.alarm on Android 12+
        exactAlarmGranted =
          settings.android?.alarm === AndroidNotificationSetting.ENABLED;
      }

      return { notificationsGranted, exactAlarmGranted, notificationStatus };
    } catch {
      return {
        notificationsGranted: false,
        exactAlarmGranted: Platform.OS !== 'android',
        notificationStatus: 'disabled',
      };
    }
  }

  async hasPermission(): Promise<boolean> {
    const state = await this.getPermissionState();
    return state.notificationsGranted;
  }

  async hasExactAlarmPermission(): Promise<boolean> {
    const state = await this.getPermissionState();
    return state.exactAlarmGranted;
  }

  async requestPermission(): Promise<boolean> {
    try {
      await AsyncStorage.setItem(NOTIFICATION_PERMISSION_ASKED_KEY, 'true');
      const settings = await notifee.requestPermission({
        alert: true,
        badge: true,
        sound: true,
      });
      return (
        settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
        settings.authorizationStatus === AuthorizationStatus.PROVISIONAL
      );
    } catch {
      return false;
    }
  }

  async openNotificationSettings(): Promise<void> {
    try {
      await notifee.openNotificationSettings();
    } catch {
      // Safe no-op if OS settings intent cannot be launched
    }
  }

  async openAlarmPermissionSettings(): Promise<void> {
    try {
      if (Platform.OS === 'android') {
        await notifee.openAlarmPermissionSettings();
      } else {
        await notifee.openNotificationSettings();
      }
    } catch {
      await this.openNotificationSettings();
    }
  }

  async hasAskedPermissionBefore(): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem(NOTIFICATION_PERMISSION_ASKED_KEY);
      return val === 'true';
    } catch {
      return false;
    }
  }

  async cancelNotification(notificationId?: string | null): Promise<void> {
    if (!notificationId) return;
    try {
      await notifee.cancelNotification(notificationId);
    } catch {
      // Idempotent cancel
    }
  }

  async cancelDisplayedNotification(notificationId?: string | null): Promise<void> {
    if (!notificationId) return;
    try {
      if (typeof notifee.cancelDisplayedNotification === 'function') {
        await notifee.cancelDisplayedNotification(notificationId);
      }
    } catch {
      // Idempotent cancel
    }
  }

  async cancelReminderNotifications(
    reminder: Pick<Reminder, 'id' | 'notificationId' | 'snoozeNotificationId'>,
  ): Promise<void> {
    const ids = new Set<string>();
    if (reminder.notificationId) ids.add(reminder.notificationId);
    if (reminder.snoozeNotificationId) ids.add(reminder.snoozeNotificationId);
    const snoozeId = buildSnoozeNotificationId(reminder.id);
    ids.add(snoozeId);

    try {
      const scheduledIds = await notifee.getTriggerNotificationIds();
      const regularPrefix = `rem_${reminder.id}_`;
      for (const existingId of scheduledIds) {
        if (existingId === snoozeId || existingId.startsWith(regularPrefix)) {
          ids.add(existingId);
        }
      }
    } catch {
      // Proceed with known IDs if trigger query is unavailable
    }

    for (const id of ids) {
      await this.cancelNotification(id);
      await this.cancelDisplayedNotification(id);
    }
  }

  private async scheduleSingleTrigger(
    notificationId: string,
    reminder: Reminder,
    fireTimestampMs: number,
    repeatFrequency: RepeatFrequency | undefined,
    exactAlarmGranted: boolean,
    warmBody?: string,
  ): Promise<'scheduled_exact' | 'scheduled_inexact' | 'not_scheduled'> {
    const subtitleTime = format24hTo12h(reminder.scheduledTime);
    const body =
      warmBody ??
      (reminder.notes
        ? `${subtitleTime} · ${reminder.notes}`
        : `Scheduled for ${subtitleTime}`);

    const buildNotification = () => ({
      id: notificationId,
      title: reminder.urgentAlarm ? `Priority: ${reminder.title}` : reminder.title,
      body,
      data: {
        reminderId: reminder.id,
        type: 'reminder',
      },
      android: {
        channelId: reminder.urgentAlarm ? CHANNEL_URGENT : CHANNEL_DEFAULT,
        category: reminder.urgentAlarm
          ? AndroidCategory.ALARM
          : AndroidCategory.REMINDER,
        pressAction: { id: 'default' },
        actions: [
          { title: 'Complete', pressAction: { id: 'complete' } },
          { title: 'Snooze 10m', pressAction: { id: 'snooze' } },
        ],
      },
      ios: {
        categoryId: IOS_CATEGORY_REMINDER,
        sound: 'default',
        interruptionLevel: (reminder.urgentAlarm
          ? 'timeSensitive'
          : 'active') as 'timeSensitive' | 'active',
      },
    });

    const createWithMode = async (useExact: boolean): Promise<void> => {
      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: fireTimestampMs,
        ...(repeatFrequency !== undefined ? { repeatFrequency } : {}),
        // Omit allowWhileIdle: true when inexact so Notifee picks AlarmType.SET_AND_ALLOW_WHILE_IDLE (no SCHEDULE_EXACT_ALARM)
        alarmManager: {
          type: useExact
            ? AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE
            : AlarmType.SET_AND_ALLOW_WHILE_IDLE,
        },
      };
      await notifee.createTriggerNotification(buildNotification(), trigger);
    };

    try {
      await createWithMode(exactAlarmGranted);
      return exactAlarmGranted ? 'scheduled_exact' : 'scheduled_inexact';
    } catch {
      if (exactAlarmGranted) {
        try {
          await createWithMode(false);
          return 'scheduled_inexact';
        } catch {
          return 'not_scheduled';
        }
      }
      return 'not_scheduled';
    }
  }

  async scheduleReminder(
    reminder: Reminder,
    warmBody?: string,
  ): Promise<ScheduleReminderResult> {
    if (reminder.done || reminder.status === 'dismissed') {
      await this.cancelReminderNotifications(reminder);
      return {
        notificationId: reminder.notificationId,
        snoozeNotificationId: null,
        scheduleStatus: 'not_scheduled',
      };
    }

    await this.init();
    const { notificationsGranted, exactAlarmGranted } =
      await this.getPermissionState();

    await this.cancelReminderNotifications(reminder);

    if (!notificationsGranted) {
      return {
        notificationId: reminder.notificationId,
        snoozeNotificationId: null,
        scheduleStatus: 'notifications_off',
      };
    }

    const now = new Date();
    const notificationId =
      reminder.notificationId ||
      buildNotificationId(
        reminder.id,
        reminder.scheduledDate,
        reminder.scheduledTime,
      );

    const snoozeDate = reminder.snoozedUntil
      ? new Date(reminder.snoozedUntil)
      : null;
    const hasFutureSnooze =
      snoozeDate !== null &&
      !Number.isNaN(snoozeDate.getTime()) &&
      snoozeDate.getTime() > now.getTime();

    if (hasFutureSnooze && snoozeDate) {
      const snoozeNotificationId =
        reminder.snoozeNotificationId || buildSnoozeNotificationId(reminder.id);
      const snoozeStatus = await this.scheduleSingleTrigger(
        snoozeNotificationId,
        reminder,
        snoozeDate.getTime(),
        undefined,
        exactAlarmGranted,
        warmBody,
      );

      // Preserve future regular cadence alongside a one-off snooze trigger
      const repeatFrequency = resolveRepeatFrequency(reminder.recurrence);
      if (repeatFrequency !== undefined) {
        const nextRegularDate = getNextRegularRecurringFireDate(reminder, now);
        if (nextRegularDate) {
          await this.scheduleSingleTrigger(
            notificationId,
            reminder,
            nextRegularDate.getTime(),
            repeatFrequency,
            exactAlarmGranted,
            warmBody,
          );
        }
      }

      return {
        notificationId,
        snoozeNotificationId:
          snoozeStatus === 'not_scheduled' ? null : snoozeNotificationId,
        scheduleStatus: snoozeStatus,
      };
    }

    const fireDate = getEffectiveFireTimestamp(reminder);
    if (!fireDate || fireDate.getTime() <= now.getTime()) {
      return {
        notificationId,
        snoozeNotificationId: null,
        scheduleStatus: 'not_scheduled',
      };
    }

    const repeatFrequency = resolveRepeatFrequency(reminder.recurrence);
    const status = await this.scheduleSingleTrigger(
      notificationId,
      reminder,
      fireDate.getTime(),
      repeatFrequency,
      exactAlarmGranted,
      warmBody,
    );

    return {
      notificationId,
      snoozeNotificationId: null,
      scheduleStatus: status,
    };
  }

  async snoozeReminder(
    reminder: Reminder,
    offsetMinutes: number,
    warmBody?: string,
  ): Promise<ScheduleReminderResult & { snoozedUntil: string }> {
    const snoozeDate = new Date(Date.now() + offsetMinutes * 60 * 1000);
    const snoozedUntil = snoozeDate.toISOString();
    const snoozeNotificationId = buildSnoozeNotificationId(reminder.id);
    const updated: Reminder = {
      ...reminder,
      done: false,
      status: 'pending',
      snoozedUntil,
      snoozeNotificationId,
    };
    const res = await this.scheduleReminder(updated, warmBody);
    return { ...res, snoozedUntil };
  }

  /**
   * Reconciles OS-scheduled trigger notifications with stored reminders.
   * Respects iOS 64-pending-notification limit by prioritizing soonest reminders.
   */
  async syncNotificationsWithStorage(
    reminders: Reminder[],
    warmBodyProvider?: (reminder: Reminder) => string | undefined,
    options?: SyncNotificationsOptions,
  ): Promise<Record<string, ReminderScheduleStatus>> {
    const statusMap: Record<string, ReminderScheduleStatus> = {};
    try {
      await this.init();
      const { notificationsGranted, exactAlarmGranted } =
        await this.getPermissionState();
      const scheduledIds = new Set(await notifee.getTriggerNotificationIds());

      if (!notificationsGranted) {
        for (const existingId of scheduledIds) {
          if (existingId.startsWith('rem_')) {
            await this.cancelNotification(existingId);
          }
        }
        for (const r of reminders) {
          if (!r.done && r.status !== 'dismissed') {
            statusMap[r.id] = 'notifications_off';
          }
        }
        return statusMap;
      }

      const now = Date.now();
      const nowDate = new Date(now);

      const activeFuture = reminders
        .filter(r => {
          if (r.done || r.status === 'dismissed') return false;
          const fireDate = getEffectiveFireTimestamp(r);
          return fireDate !== null && fireDate.getTime() > now;
        })
        .sort((a, b) => {
          const tA = getEffectiveFireTimestamp(a)?.getTime() ?? 0;
          const tB = getEffectiveFireTimestamp(b)?.getTime() ?? 0;
          return tA - tB;
        });

      const capped =
        Platform.OS === 'ios' ? activeFuture.slice(0, 56) : activeFuture;

      const desiredIds = new Set<string>();
      for (const r of capped) {
        const regularId =
          r.notificationId ||
          buildNotificationId(r.id, r.scheduledDate, r.scheduledTime);
        const snoozeDt = r.snoozedUntil ? new Date(r.snoozedUntil) : null;
        const hasFutureSnooze =
          snoozeDt !== null &&
          !Number.isNaN(snoozeDt.getTime()) &&
          snoozeDt.getTime() > now;

        if (hasFutureSnooze) {
          desiredIds.add(
            r.snoozeNotificationId || buildSnoozeNotificationId(r.id),
          );
          if (r.recurrence !== 'none' && getNextRegularRecurringFireDate(r, nowDate)) {
            desiredIds.add(regularId);
          }
        } else {
          desiredIds.add(regularId);
        }
      }

      for (const existingId of scheduledIds) {
        if (existingId.startsWith('rem_') && !desiredIds.has(existingId)) {
          await this.cancelNotification(existingId);
        }
      }

      const expectedModeStatus: ReminderScheduleStatus = exactAlarmGranted
        ? 'scheduled_exact'
        : 'scheduled_inexact';

      for (const rem of capped) {
        const regularId =
          rem.notificationId ||
          buildNotificationId(rem.id, rem.scheduledDate, rem.scheduledTime);
        const snoozeDt = rem.snoozedUntil ? new Date(rem.snoozedUntil) : null;
        const hasFutureSnooze =
          snoozeDt !== null &&
          !Number.isNaN(snoozeDt.getTime()) &&
          snoozeDt.getTime() > now;

        const snoozeId =
          rem.snoozeNotificationId || buildSnoozeNotificationId(rem.id);

        const missingRegular =
          (!hasFutureSnooze ||
            (rem.recurrence !== 'none' &&
              getNextRegularRecurringFireDate(rem, nowDate) !== null)) &&
          !scheduledIds.has(regularId);
        const missingSnooze = hasFutureSnooze && !scheduledIds.has(snoozeId);
        const modeMismatch = rem.scheduleStatus !== expectedModeStatus;

        if (
          options?.forceReschedule ||
          missingRegular ||
          missingSnooze ||
          modeMismatch
        ) {
          const warmBody = warmBodyProvider ? warmBodyProvider(rem) : undefined;
          const result = await this.scheduleReminder(rem, warmBody);
          statusMap[rem.id] = result.scheduleStatus;
        } else if (rem.scheduleStatus) {
          statusMap[rem.id] = rem.scheduleStatus;
        }
      }

      return statusMap;
    } catch {
      return statusMap;
    }
  }

  setupForegroundHandler(
    callbacks: ForegroundNotificationCallbacks,
  ): () => void {
    try {
      return notifee.onForegroundEvent((event: Event) => {
        const reminderId = event.detail.notification?.data?.reminderId as
          | string
          | undefined;
        if (!reminderId) return;

        if (event.type === EventType.DELIVERED) {
          callbacks.onDelivered?.(
            reminderId,
            event.detail.notification?.title || 'Reminder',
            event.detail.notification?.body,
          );
        } else if (event.type === EventType.PRESS) {
          callbacks.onPressReminder?.(reminderId);
        } else if (event.type === EventType.ACTION_PRESS) {
          const actionId = event.detail.pressAction?.id;
          if (actionId === 'complete') {
            callbacks.onActionComplete?.(reminderId);
          } else if (actionId === 'snooze') {
            callbacks.onActionSnooze?.(reminderId, 10);
          }
        }
      });
    } catch {
      return () => {};
    }
  }

  registerBackgroundHandler(): void {
    try {
      notifee.onBackgroundEvent(async (event: Event) => {
        const reminderId = event.detail.notification?.data?.reminderId as
          | string
          | undefined;
        if (!reminderId || event.type !== EventType.ACTION_PRESS) return;

        const actionId = event.detail.pressAction?.id;
        if (actionId !== 'complete' && actionId !== 'snooze') return;

        await enqueueReminderStorageOp(async () => {
          try {
            const raw = await AsyncStorage.getItem(REMINDERS_STORAGE_KEY);
            if (!raw) return;
            const list: Reminder[] = JSON.parse(raw);
            if (!Array.isArray(list)) return;

            const now = new Date();

            if (actionId === 'complete') {
              const existing = list.find(r => r.id === reminderId);
              const outcome = applyReminderComplete(list, reminderId, now);

              await this.cancelDisplayedNotification(event.detail.notification?.id);
              if (existing) {
                await this.cancelReminderNotifications(existing);
              }

              if (!outcome.changed) {
                return;
              }

              let finalList = outcome.list;
              if (outcome.spawned) {
                const res = await this.scheduleReminder(outcome.spawned);
                finalList = finalList.map(item =>
                  item.id === outcome.spawned?.id
                    ? {
                        ...item,
                        notificationId:
                          res.notificationId || item.notificationId,
                        scheduleStatus: res.scheduleStatus,
                      }
                    : item,
                );
              }

              await AsyncStorage.setItem(
                REMINDERS_STORAGE_KEY,
                JSON.stringify(finalList),
              );
              await AsyncStorage.setItem(
                REMINDERS_BG_UPDATED_AT_KEY,
                String(now.getTime()),
              );
              return;
            }

            if (actionId === 'snooze') {
              const outcome = applyReminderSnooze(list, reminderId, 10, now);
              if (!outcome.changed || !outcome.target) return;

              await this.cancelDisplayedNotification(event.detail.notification?.id);
              const res = await this.scheduleReminder(outcome.target);

              const finalList = outcome.list.map(item =>
                item.id === reminderId
                  ? {
                      ...item,
                      notificationId: res.notificationId || item.notificationId,
                      snoozeNotificationId:
                        res.snoozeNotificationId ?? item.snoozeNotificationId,
                      scheduleStatus: res.scheduleStatus,
                    }
                  : item,
              );

              await AsyncStorage.setItem(
                REMINDERS_STORAGE_KEY,
                JSON.stringify(finalList),
              );
              await AsyncStorage.setItem(
                REMINDERS_BG_UPDATED_AT_KEY,
                String(now.getTime()),
              );
            }
          } catch {
            // Safe background fallback
          }
        });
      });
    } catch {
      // Safe no-op in Jest
    }
  }
}

export const ReminderNotificationService = new ReminderNotificationServiceImpl();
