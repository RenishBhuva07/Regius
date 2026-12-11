import { Colors } from '../../Assets/StyleUtilities/Colors';
import {
  formatDisplayDate,
  toLocalISODate,
} from '../../Utils/taskDateUtils';
import {
  computeReminderStatus,
  format24hTo12h,
  formatRecurrenceLabel,
  formatRemindBeforeLabel,
  getDefaultReminderTime24h,
  getNextReminderDateISO,
  getReminderScheduledDateTime,
  normalizeReminderRecurrence,
  normalizeReminderScheduleDate,
  normalizeRemindBeforeMinutes,
  to24HourTime,
} from '../../Utils/reminderDateUtils';
import {
  AddReminderInput,
  Reminder,
  ReminderScheduleStatus,
} from './types';

export function resolveReminderCategoryColor(category: string): string {
  switch (category) {
    case 'health':
    case 'sport':
      return Colors.AccentGreen;
    case 'work':
    case 'works':
      return Colors.LavenderPurple;
    case 'events':
      return Colors.AccentAmber;
    case 'daily':
    default:
      return Colors.AccentYellow;
  }
}

export function normalizeReminderCategory(category?: string): string {
  if (!category) return 'daily';
  const clean = category.trim().toLowerCase();
  if (clean === 'works') return 'work';
  if (clean === 'sport') return 'health';
  return clean;
}

export function buildNotificationId(
  id: string,
  scheduledDate: string,
  scheduledTime: string,
): string {
  return `rem_${id}_${scheduledDate}_${scheduledTime.replace(':', '')}`;
}

export function buildSnoozeNotificationId(id: string): string {
  return `rem_snooze_${id}`;
}

export function createReminderEntity(
  data: AddReminderInput,
  now: Date = new Date(),
): Reminder {
  const todayISO = toLocalISODate(now);
  const scheduledDate = data.scheduledDate
    ? data.scheduledDate
    : data.date
    ? normalizeReminderScheduleDate(data.date, now).scheduledDate
    : todayISO;

  const scheduledTime = data.scheduledTime
    ? to24HourTime(data.scheduledTime)
    : data.time
    ? to24HourTime(data.time)
    : getDefaultReminderTime24h(now);

  const recurrence =
    data.recurrence ?? normalizeReminderRecurrence(data.repeat);
  const remindBeforeMinutes =
    data.remindBeforeMinutes ?? normalizeRemindBeforeMinutes(data.remindBefore);
  const category = normalizeReminderCategory(data.category);
  const id = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const base: Reminder = {
    id,
    title: data.title.replace(/[\r\n]+/g, ' ').trim(),
    notes: data.notes?.trim() || undefined,
    scheduledDate,
    scheduledTime,
    date: formatDisplayDate(scheduledDate, todayISO),
    time: format24hTo12h(scheduledTime),
    category,
    recurrence,
    repeat: formatRecurrenceLabel(recurrence),
    done: false,
    status: 'pending',
    snoozedUntil: null,
    notificationId: buildNotificationId(id, scheduledDate, scheduledTime),
    snoozeNotificationId: null,
    seriesId: id,
    nextOccurrenceId: null,
    remindBeforeMinutes,
    remindBefore: formatRemindBeforeLabel(remindBeforeMinutes),
    urgentAlarm: data.urgentAlarm ?? false,
    voiceNudge: data.voiceNudge ?? true,
    sound: data.sound || 'Gentle Bell',
    color: resolveReminderCategoryColor(category),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: null,
  };

  return {
    ...base,
    status: computeReminderStatus(base, now),
  };
}

export function updateReminderEntity(
  existing: Reminder,
  updates: Partial<Omit<Reminder, 'id'>>,
  now: Date = new Date(),
): Reminder {
  const todayISO = toLocalISODate(now);

  let scheduledDate = existing.scheduledDate;
  if (updates.scheduledDate !== undefined) {
    scheduledDate = updates.scheduledDate;
  } else if (updates.date !== undefined) {
    scheduledDate = normalizeReminderScheduleDate(updates.date, now)
      .scheduledDate;
  }

  let scheduledTime = existing.scheduledTime;
  if (updates.scheduledTime !== undefined) {
    scheduledTime = to24HourTime(updates.scheduledTime);
  } else if (updates.time !== undefined) {
    scheduledTime = to24HourTime(updates.time);
  }

  const recurrence =
    updates.recurrence ??
    (updates.repeat !== undefined
      ? normalizeReminderRecurrence(updates.repeat)
      : existing.recurrence);

  const remindBeforeMinutes =
    updates.remindBeforeMinutes ??
    (updates.remindBefore !== undefined
      ? normalizeRemindBeforeMinutes(updates.remindBefore)
      : existing.remindBeforeMinutes);

  const category = updates.category
    ? normalizeReminderCategory(updates.category)
    : existing.category;

  const scheduleChanged =
    scheduledDate !== existing.scheduledDate ||
    scheduledTime !== existing.scheduledTime ||
    recurrence !== existing.recurrence ||
    remindBeforeMinutes !== existing.remindBeforeMinutes;

  const notificationId =
    updates.notificationId ??
    (scheduledDate !== existing.scheduledDate ||
    scheduledTime !== existing.scheduledTime
      ? buildNotificationId(existing.id, scheduledDate, scheduledTime)
      : existing.notificationId);

  const merged: Reminder = {
    ...existing,
    ...updates,
    category,
    scheduledDate,
    scheduledTime,
    date: formatDisplayDate(scheduledDate, todayISO),
    time: format24hTo12h(scheduledTime),
    recurrence,
    repeat: formatRecurrenceLabel(recurrence),
    remindBeforeMinutes,
    remindBefore: formatRemindBeforeLabel(remindBeforeMinutes),
    notificationId,
    scheduleStatus: scheduleChanged ? updates.scheduleStatus : (updates.scheduleStatus ?? existing.scheduleStatus),
    color: updates.color || resolveReminderCategoryColor(category),
    updatedAt: now.toISOString(),
  };

  return {
    ...merged,
    status: computeReminderStatus(merged, now),
  };
}

export function hydrateStoredReminder(
  raw: Partial<Reminder>,
  now: Date = new Date(),
): Reminder {
  const todayISO = toLocalISODate(now);
  const scheduledDate = raw.scheduledDate
    ? raw.scheduledDate
    : normalizeReminderScheduleDate(raw.date, now).scheduledDate;
  const scheduledTime = raw.scheduledTime
    ? to24HourTime(raw.scheduledTime)
    : to24HourTime(raw.time);
  const recurrence =
    raw.recurrence ?? normalizeReminderRecurrence(raw.repeat);
  const remindBeforeMinutes =
    raw.remindBeforeMinutes ?? normalizeRemindBeforeMinutes(raw.remindBefore);
  const category = normalizeReminderCategory(raw.category);
  const id = raw.id || `${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const hydrated: Reminder = {
    id,
    title: raw.title || 'Untitled Reminder',
    notes: raw.notes,
    scheduledDate,
    scheduledTime,
    date: formatDisplayDate(scheduledDate, todayISO),
    time: format24hTo12h(scheduledTime),
    category,
    recurrence,
    repeat: formatRecurrenceLabel(recurrence),
    done: Boolean(raw.done),
    status: raw.status || (raw.done ? 'completed' : 'pending'),
    snoozedUntil: raw.snoozedUntil ?? null,
    notificationId:
      raw.notificationId ||
      buildNotificationId(id, scheduledDate, scheduledTime),
    snoozeNotificationId: raw.snoozeNotificationId ?? null,
    seriesId: raw.seriesId || id,
    nextOccurrenceId: raw.nextOccurrenceId ?? null,
    scheduleStatus: raw.scheduleStatus,
    remindBeforeMinutes,
    remindBefore: formatRemindBeforeLabel(remindBeforeMinutes),
    urgentAlarm: Boolean(raw.urgentAlarm),
    voiceNudge: raw.voiceNudge ?? true,
    sound: raw.sound || 'Gentle Bell',
    color: raw.color || resolveReminderCategoryColor(category),
    createdAt: raw.createdAt || now.toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || now.toISOString(),
    completedAt: raw.completedAt ?? null,
  };

  return {
    ...hydrated,
    status: computeReminderStatus(hydrated, now),
  };
}

export function createNextOccurrenceReminder(
  completedReminder: Reminder,
  now: Date = new Date(),
): Reminder | null {
  if (!completedReminder.recurrence || completedReminder.recurrence === 'none') {
    return null;
  }

  const todayISO = toLocalISODate(now);
  const nextDateISO = getNextReminderDateISO(
    completedReminder.scheduledDate,
    completedReminder.recurrence,
    now,
  );
  const id = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const next: Reminder = {
    ...completedReminder,
    id,
    scheduledDate: nextDateISO,
    date: formatDisplayDate(nextDateISO, todayISO),
    done: false,
    status: 'pending',
    snoozedUntil: null,
    snoozeNotificationId: null,
    seriesId: completedReminder.seriesId || completedReminder.id,
    nextOccurrenceId: null,
    scheduleStatus: undefined,
    notificationId: buildNotificationId(
      id,
      nextDateISO,
      completedReminder.scheduledTime,
    ),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: null,
  };

  return {
    ...next,
    status: computeReminderStatus(next, now),
  };
}

function hasActiveNextOccurrence(
  list: Reminder[],
  completedReminder: Reminder,
  nextDateISO: string,
): boolean {
  const targetSeriesId = completedReminder.seriesId || completedReminder.id;
  return list.some(item => {
    if (item.id === completedReminder.id || item.done) return false;
    if (completedReminder.nextOccurrenceId && item.id === completedReminder.nextOccurrenceId) {
      return true;
    }
    const itemSeriesId = item.seriesId || item.id;
    return (
      itemSeriesId === targetSeriesId &&
      item.scheduledDate >= nextDateISO &&
      item.scheduledTime === completedReminder.scheduledTime
    );
  });
}

export interface ReminderMutationOutcome {
  list: Reminder[];
  target: Reminder | null;
  spawned: Reminder | null;
  changed: boolean;
}

/** Idempotent completion rule shared by foreground UI and background notification handler. */
export function applyReminderComplete(
  list: Reminder[],
  reminderId: string,
  now: Date = new Date(),
): ReminderMutationOutcome {
  const existing = list.find(r => r.id === reminderId);
  if (!existing) {
    return { list, target: null, spawned: null, changed: false };
  }
  if (existing.done) {
    return { list, target: existing, spawned: null, changed: false };
  }

  let completed: Reminder = {
    ...existing,
    done: true,
    status: 'completed',
    completedAt: now.toISOString(),
    snoozedUntil: null,
    snoozeNotificationId: null,
    updatedAt: now.toISOString(),
  };

  let spawned: Reminder | null = null;
  if (completed.recurrence && completed.recurrence !== 'none') {
    const nextDateISO = getNextReminderDateISO(
      completed.scheduledDate,
      completed.recurrence,
      now,
    );
    if (!hasActiveNextOccurrence(list, completed, nextDateISO)) {
      spawned = createNextOccurrenceReminder(completed, now);
      if (spawned) {
        completed = {
          ...completed,
          nextOccurrenceId: spawned.id,
        };
      }
    }
  }

  const nextList = list.map(r => (r.id === reminderId ? completed : r));
  return {
    list: spawned ? [spawned, ...nextList] : nextList,
    target: completed,
    spawned,
    changed: true,
  };
}

/** Idempotent reopen rule for restoring a completed reminder without duplicating recurrence. */
export function applyReminderReopen(
  list: Reminder[],
  reminderId: string,
  now: Date = new Date(),
): ReminderMutationOutcome {
  const existing = list.find(r => r.id === reminderId);
  if (!existing) {
    return { list, target: null, spawned: null, changed: false };
  }
  if (!existing.done) {
    return { list, target: existing, spawned: null, changed: false };
  }

  const restored: Reminder = {
    ...existing,
    done: false,
    completedAt: null,
    status: computeReminderStatus({ ...existing, done: false }, now),
    updatedAt: now.toISOString(),
  };

  return {
    list: list.map(r => (r.id === reminderId ? restored : r)),
    target: restored,
    spawned: null,
    changed: true,
  };
}

export function applyReminderToggle(
  list: Reminder[],
  reminderId: string,
  now: Date = new Date(),
): ReminderMutationOutcome {
  const existing = list.find(r => r.id === reminderId);
  if (!existing) {
    return { list, target: null, spawned: null, changed: false };
  }
  return existing.done
    ? applyReminderReopen(list, reminderId, now)
    : applyReminderComplete(list, reminderId, now);
}

/** Shared snooze transition preserving recurrence identity and using a dedicated snooze trigger ID. */
export function applyReminderSnooze(
  list: Reminder[],
  reminderId: string,
  offsetMinutes: number,
  now: Date = new Date(),
): {
  list: Reminder[];
  target: Reminder | null;
  snoozedUntil: string;
  snoozeNotificationId: string;
  changed: boolean;
} {
  const snoozeDate = new Date(now.getTime() + offsetMinutes * 60 * 1000);
  const snoozedUntil = snoozeDate.toISOString();
  const snoozeNotificationId = buildSnoozeNotificationId(reminderId);
  const existing = list.find(r => r.id === reminderId);
  if (!existing) {
    return {
      list,
      target: null,
      snoozedUntil,
      snoozeNotificationId,
      changed: false,
    };
  }

  const updated: Reminder = {
    ...existing,
    done: false,
    status: 'pending',
    snoozedUntil,
    snoozeNotificationId,
    updatedAt: now.toISOString(),
  };

  return {
    list: list.map(r => (r.id === reminderId ? updated : r)),
    target: updated,
    snoozedUntil,
    snoozeNotificationId,
    changed: true,
  };
}

export interface ReminderAlertStatusInfo {
  status: ReminderScheduleStatus | 'completed';
  label:
    | 'Completed'
    | 'Scheduled'
    | 'Scheduled · may be delayed'
    | 'Notifications off'
    | 'Alert not scheduled';
  badgeVariant: 'green' | 'purple' | 'orange' | 'red';
  needsSettingsAction: boolean;
}

export function getReminderAlertStatus(
  reminder: Pick<Reminder, 'done' | 'status' | 'scheduleStatus'>,
  permissions: {
    notificationsGranted: boolean;
    exactAlarmGranted: boolean;
  },
): ReminderAlertStatusInfo {
  if (reminder.done) {
    return {
      status: 'completed',
      label: 'Completed',
      badgeVariant: 'green',
      needsSettingsAction: false,
    };
  }
  if (!permissions.notificationsGranted) {
    return {
      status: 'notifications_off',
      label: 'Notifications off',
      badgeVariant: 'orange',
      needsSettingsAction: true,
    };
  }
  if (reminder.scheduleStatus === 'not_scheduled') {
    return {
      status: 'not_scheduled',
      label: 'Alert not scheduled',
      badgeVariant: 'red',
      needsSettingsAction: true,
    };
  }
  if (!permissions.exactAlarmGranted || reminder.scheduleStatus === 'scheduled_inexact') {
    if (reminder.scheduleStatus === 'scheduled_inexact' || reminder.scheduleStatus === 'scheduled_exact') {
      return {
        status: 'scheduled_inexact',
        label: 'Scheduled · may be delayed',
        badgeVariant: 'orange',
        needsSettingsAction: !permissions.exactAlarmGranted,
      };
    }
    if (reminder.scheduleStatus === undefined) {
      return {
        status: 'not_scheduled',
        label: 'Alert not scheduled',
        badgeVariant: 'red',
        needsSettingsAction: true,
      };
    }
  }
  if (reminder.scheduleStatus === 'scheduled_exact') {
    return {
      status: 'scheduled_exact',
      label: 'Scheduled',
      badgeVariant: 'purple',
      needsSettingsAction: false,
    };
  }
  return {
    status: 'not_scheduled',
    label: 'Alert not scheduled',
    badgeVariant: 'red',
    needsSettingsAction: true,
  };
}

export function sortRemindersBySchedule(reminders: Reminder[]): Reminder[] {
  return [...reminders].sort((a, b) => {
    const dtA = getReminderScheduledDateTime(a)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const dtB = getReminderScheduledDateTime(b)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    if (dtA !== dtB) return dtA - dtB;
    return a.title.localeCompare(b.title);
  });
}

export function getNextUpcomingReminder(
  reminders: Reminder[],
  now: Date = new Date(),
): Reminder | null {
  const pending = sortRemindersBySchedule(reminders.filter(r => !r.done));
  if (pending.length === 0) return null;
  const future = pending.find(r => {
    const dt = getReminderScheduledDateTime(r);
    return dt ? dt.getTime() >= now.getTime() : false;
  });
  return future || pending[0];
}
