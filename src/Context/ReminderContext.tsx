import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { Colors } from '../Assets/StyleUtilities/Colors';
import { toLocalISODate, addDaysToISO, formatDisplayDate } from '../Utils/taskDateUtils';
import {
  computeReminderStatus,
  format24hTo12h,
  getDefaultReminderTime24h,
  getReminderScheduledDateTime,
} from '../Utils/reminderDateUtils';
import {
  AddReminderInput,
  Reminder,
  ReminderRecurrence,
  ReminderScheduleStatus,
  ReminderStatus,
  RemindBefore,
} from '../Services/Reminders/types';
import {
  applyReminderComplete,
  applyReminderReopen,
  applyReminderSnooze,
  applyReminderToggle,
  createReminderEntity,
  hydrateStoredReminder,
  updateReminderEntity,
} from '../Services/Reminders/ReminderService';
import {
  enqueueReminderStorageOp,
  REMINDERS_BG_UPDATED_AT_KEY,
  REMINDERS_STORAGE_KEY,
  ReminderNotificationService,
  ScheduleReminderResult,
  NotificationPermissionStatus,
} from '../Services/Reminders/ReminderNotificationService';
import { COIN_RULES } from '../Services/Milestone/MilestoneService';
import { emitCoinAward } from '../Services/Milestone/CoinRewardFeedback';
import { navigationRef } from '../Navigators/Navigator';
import { VoiceSettingsService } from '../Services/VoiceSettingsService';
import { RegiusSpeechService } from '../Services/RegiusSpeechService';
import { AudioSessionCoordinator } from '../Services/AudioSessionCoordinator';
import { ReminderVoiceScriptService } from '../Services/Reminders/ReminderVoiceScriptService';
import { BadgeVariant } from '../Common/Badge';
import {
  OfficeBagIcon,
  HeartEmblemIcon,
  PictureEmblemIcon,
  SparkleEmblemIcon,
  FlameEmblemIcon,
} from '../Common/EmblemIcons';

export type {
  Reminder,
  ReminderRecurrence,
  ReminderScheduleStatus,
  ReminderStatus,
  RemindBefore,
  AddReminderInput,
};

export type PermissionSheetMode = 'notifications' | 'exact_alarm';

const REMINDER_CATEGORIES_STORAGE_KEY = '@regius_reminder_categories_v1';

export type ReminderCategoryIconKey =
  | 'bag'
  | 'heart'
  | 'picture'
  | 'sparkles'
  | 'flame';

export interface ReminderCategoryItem {
  id: string;
  label: string;
  bgColor: string;
  borderColor: string;
  shadowColor: string;
  accentColor: string;
  checkColor: string;
  badgeVariant?: BadgeVariant;
  iconKey: ReminderCategoryIconKey;
  Icon: React.ComponentType<any>;
  isCustom?: boolean;
}

interface StoredReminderCustomCategory {
  id: string;
  label: string;
  bgColor: string;
  borderColor: string;
  shadowColor: string;
  accentColor: string;
  checkColor: string;
  badgeVariant?: BadgeVariant;
  iconKey: ReminderCategoryIconKey;
}

function resolveReminderCategoryIcon(
  iconKey?: ReminderCategoryIconKey,
): React.ComponentType<any> {
  switch (iconKey) {
    case 'heart':
      return HeartEmblemIcon;
    case 'picture':
      return PictureEmblemIcon;
    case 'sparkles':
      return SparkleEmblemIcon;
    case 'flame':
      return FlameEmblemIcon;
    case 'bag':
    default:
      return OfficeBagIcon;
  }
}

function inferReminderCategoryIconKey(
  Icon?: React.ComponentType<any>,
): ReminderCategoryIconKey {
  if (Icon === HeartEmblemIcon) return 'heart';
  if (Icon === PictureEmblemIcon) return 'picture';
  if (Icon === SparkleEmblemIcon) return 'sparkles';
  if (Icon === FlameEmblemIcon) return 'flame';
  return 'bag';
}

export const DEFAULT_REMINDER_CATEGORIES: ReminderCategoryItem[] = [
  {
    id: 'daily',
    label: 'Daily',
    bgColor: Colors.WorkLightBg,
    borderColor: Colors.WorkLightBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.TaskGoldVivid,
    checkColor: Colors.HabitBurnishedAmber,
    badgeVariant: 'yellow',
    iconKey: 'heart',
    Icon: HeartEmblemIcon,
  },
  {
    id: 'work',
    label: 'Work',
    bgColor: Colors.MindfulLightBg,
    borderColor: Colors.MindfulLightBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.LavenderPurple,
    checkColor: Colors.MindfulTextAccent,
    badgeVariant: 'purple',
    iconKey: 'bag',
    Icon: OfficeBagIcon,
  },
  {
    id: 'health',
    label: 'Health',
    bgColor: Colors.WellnessLightBg,
    borderColor: Colors.WellnessLightBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.AccentGreen,
    checkColor: Colors.GreenGracious,
    badgeVariant: 'green',
    iconKey: 'picture',
    Icon: PictureEmblemIcon,
  },
  {
    id: 'events',
    label: 'Events',
    bgColor: Colors.CategoryPeachBg,
    borderColor: Colors.CategoryPeachBorder,
    shadowColor: Colors.PureBlack,
    accentColor: Colors.CategoryOrangeAccent,
    checkColor: Colors.CategoryOrangeCheck,
    badgeVariant: 'orange',
    iconKey: 'sparkles',
    Icon: SparkleEmblemIcon,
  },
];

const TODAY_ISO = toLocalISODate();
const TOMORROW_ISO = addDaysToISO(TODAY_ISO, 1);
const SEED_CREATED_AT = new Date().toISOString();

export const INITIAL_REMINDERS: Reminder[] = [
  {
    id: '1',
    title: 'Morning Meditation & Breathing',
    notes: '15 mins mindfulness',
    scheduledDate: TODAY_ISO,
    scheduledTime: '07:30',
    time: '07:30 AM',
    date: 'Today',
    category: 'health',
    recurrence: 'daily',
    repeat: 'Daily',
    done: false,
    status: 'pending',
    remindBeforeMinutes: 5,
    remindBefore: '5 mins before',
    urgentAlarm: false,
    voiceNudge: true,
    sound: 'Gentle Bell',
    color: Colors.AccentGreen,
    createdAt: SEED_CREATED_AT,
    completedAt: null,
  },
  {
    id: '2',
    title: 'Product Strategy Sync Call',
    notes: 'Google Meet with product team',
    scheduledDate: TODAY_ISO,
    scheduledTime: '11:00',
    time: '11:00 AM',
    date: 'Today',
    category: 'work',
    recurrence: 'none',
    repeat: 'Once',
    done: true,
    status: 'completed',
    remindBeforeMinutes: 5,
    remindBefore: '5 mins before',
    urgentAlarm: false,
    voiceNudge: true,
    sound: 'Gentle Bell',
    color: Colors.LavenderPurple,
    createdAt: SEED_CREATED_AT,
    completedAt: SEED_CREATED_AT,
  },
  {
    id: '3',
    title: 'Hydration & 2L Water Refill',
    notes: 'Keep bottle full',
    scheduledDate: TODAY_ISO,
    scheduledTime: '14:00',
    time: '02:00 PM',
    date: 'Today',
    category: 'daily',
    recurrence: 'daily',
    repeat: 'Daily',
    done: false,
    status: 'pending',
    remindBeforeMinutes: 0,
    remindBefore: 'At time of event',
    urgentAlarm: false,
    voiceNudge: true,
    sound: 'Gentle Bell',
    color: Colors.AccentYellow,
    createdAt: SEED_CREATED_AT,
    completedAt: null,
  },
  {
    id: '4',
    title: 'Evening Workout & Cardio',
    notes: 'Gym session',
    scheduledDate: TODAY_ISO,
    scheduledTime: '18:30',
    time: '06:30 PM',
    date: 'Today',
    category: 'health',
    recurrence: 'daily',
    repeat: 'Daily',
    done: false,
    status: 'pending',
    remindBeforeMinutes: 15,
    remindBefore: '15 mins before',
    urgentAlarm: false,
    voiceNudge: true,
    sound: 'Gentle Bell',
    color: Colors.AccentGreen,
    createdAt: SEED_CREATED_AT,
    completedAt: null,
  },
  {
    id: '5',
    title: 'Quarterly Team Dinner',
    notes: 'Downtown bistro',
    scheduledDate: TOMORROW_ISO,
    scheduledTime: '20:00',
    time: '08:00 PM',
    date: 'Tomorrow',
    category: 'events',
    recurrence: 'none',
    repeat: 'Once',
    done: false,
    status: 'pending',
    remindBeforeMinutes: 60,
    remindBefore: '1 hour before',
    urgentAlarm: false,
    voiceNudge: true,
    sound: 'Gentle Bell',
    color: Colors.AccentAmber,
    createdAt: SEED_CREATED_AT,
    completedAt: null,
  },
];

export interface ReminderModalPrefill {
  title?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  category?: string;
}

interface ReminderContextType {
  reminders: Reminder[];
  isRemindersHydrated: boolean;
  hasNotificationPermission: boolean;
  notificationStatus: NotificationPermissionStatus;
  hasExactAlarmPermission: boolean;
  isPermissionSheetVisible: boolean;
  permissionSheetMode: PermissionSheetMode;
  addReminder: (data: AddReminderInput) => Reminder | null;
  toggleReminder: (id: string) => Reminder | null;
  updateReminder: (
    id: string,
    updates: Partial<Omit<Reminder, 'id'>>,
  ) => Reminder | null;
  deleteReminder: (id: string) => Promise<void>;
  snoozeReminder: (id: string, offsetMinutes: number) => Promise<Reminder | null>;
  rescheduleReminder: (
    id: string,
    scheduledDate: string,
    scheduledTime?: string,
  ) => Reminder | null;
  rescheduleOverdueToToday: (targetIds?: string[]) => number;
  completeAllReminders: (targetIds?: string[]) => number;
  restoreAllReminders: (targetIds?: string[]) => number;
  requestNotificationPermission: () => Promise<boolean>;
  openNotificationSettings: () => Promise<void>;
  openAlarmPermissionSettings: () => Promise<void>;
  dismissPermissionSheet: () => void;
  openPermissionSheet: (mode?: PermissionSheetMode) => void;
  isReminderModalOpen: boolean;
  reminderModalPrefill: ReminderModalPrefill | null;
  openReminderModal: (prefill?: ReminderModalPrefill) => void;
  closeReminderModal: () => void;
  reminderCategories: ReminderCategoryItem[];
  addReminderCategory: (
    cat: Omit<ReminderCategoryItem, 'iconKey' | 'Icon'> & {
      iconKey?: ReminderCategoryIconKey;
      Icon?: React.ComponentType<any>;
    },
  ) => ReminderCategoryItem;
}

const ReminderContext = createContext<ReminderContextType>({
  reminders: [],
  isRemindersHydrated: false,
  hasNotificationPermission: false,
  notificationStatus: 'disabled',
  hasExactAlarmPermission: Platform.OS !== 'android',
  isPermissionSheetVisible: false,
  permissionSheetMode: 'notifications',
  addReminder: () => null,
  toggleReminder: () => null,
  updateReminder: () => null,
  deleteReminder: async () => {},
  snoozeReminder: async () => null,
  rescheduleReminder: () => null,
  rescheduleOverdueToToday: () => 0,
  completeAllReminders: () => 0,
  restoreAllReminders: () => 0,
  requestNotificationPermission: async () => false,
  openNotificationSettings: async () => {},
  openAlarmPermissionSettings: async () => {},
  dismissPermissionSheet: () => {},
  openPermissionSheet: () => {},
  isReminderModalOpen: false,
  reminderModalPrefill: null,
  openReminderModal: () => {},
  closeReminderModal: () => {},
  reminderCategories: DEFAULT_REMINDER_CATEGORIES,
  addReminderCategory: cat => ({
    ...cat,
    iconKey: cat.iconKey || 'sparkles',
    Icon: cat.Icon || SparkleEmblemIcon,
  }),
});

function buildWarmBody(reminder: Reminder): string | undefined {
  return reminder.voiceNudge
    ? ReminderVoiceScriptService.generateNotificationBody(reminder)
    : undefined;
}

function showScheduleOutcomeToast(
  reminder: Reminder,
  status: ReminderScheduleStatus,
): void {
  if (status === 'scheduled_exact') {
    Toast.show({
      type: 'success',
      text1: 'Reminder scheduled',
      text2: `${reminder.date} at ${reminder.time}`,
    });
  } else if (status === 'scheduled_inexact') {
    Toast.show({
      type: 'info',
      text1: 'Scheduled · may be delayed',
      text2: 'Allow exact alarms in settings for on-the-minute alerts.',
    });
  } else if (status === 'notifications_off') {
    Toast.show({
      type: 'info',
      text1: 'Reminder saved locally',
      text2: 'Notifications are off — no alert was scheduled.',
    });
  } else {
    Toast.show({
      type: 'error',
      text1: 'Alert not scheduled',
      text2: 'Reminder saved locally, but no alert could be scheduled.',
    });
  }
}

export const ReminderProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isRemindersHydrated, setIsRemindersHydrated] = useState(false);
  const [hasNotificationPermission, setHasNotificationPermission] =
    useState(false);
  const [notificationStatus, setNotificationStatus] =
    useState<NotificationPermissionStatus>('disabled');
  const [hasExactAlarmPermission, setHasExactAlarmPermission] = useState(
    Platform.OS !== 'android',
  );
  const [isPermissionSheetVisible, setIsPermissionSheetVisible] =
    useState(false);
  const [permissionSheetMode, setPermissionSheetMode] =
    useState<PermissionSheetMode>('notifications');
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [reminderModalPrefill, setReminderModalPrefill] =
    useState<ReminderModalPrefill | null>(null);
  const [customCategories, setCustomCategories] = useState<
    ReminderCategoryItem[]
  >([]);

  const hasHydratedRef = useRef(false);
  const remindersRef = useRef<Reminder[]>(reminders);
  remindersRef.current = reminders;
  const lastSeenBgUpdatedAtRef = useRef(0);
  const lastTzOffsetRef = useRef(new Date().getTimezoneOffset());
  const deletedIdsRef = useRef<Set<string>>(new Set());

  const voiceRemindersEnabledRef = useRef(true);
  const isSpeakingReminderRef = useRef(false);
  const voiceDeliveryQueueRef = useRef<Promise<void>>(Promise.resolve());

  /**
   * Serializes AsyncStorage writes and reconciles any background notification
   * mutations written while JS UI was inactive so stale React state never wins.
   */
  const persistWithBgReconciliation = useCallback(
    (localCandidate: Reminder[], touchedIds?: string[]): Promise<boolean> => {
      return enqueueReminderStorageOp(async () => {
        try {
          const [bgAtRaw, storedRaw] = await Promise.all([
            AsyncStorage.getItem(REMINDERS_BG_UPDATED_AT_KEY),
            AsyncStorage.getItem(REMINDERS_STORAGE_KEY),
          ]);
          const bgAt = bgAtRaw ? Number(bgAtRaw) || 0 : 0;

          if (bgAt > lastSeenBgUpdatedAtRef.current && storedRaw) {
            lastSeenBgUpdatedAtRef.current = bgAt;
            const parsed = JSON.parse(storedRaw);
            if (Array.isArray(parsed)) {
              const now = new Date();
              const touchedSet = new Set(touchedIds || []);
              const storedHydrated = parsed.map(item =>
                hydrateStoredReminder(item, now),
              );
              const storedMap = new Map(storedHydrated.map(r => [r.id, r]));

              const merged = localCandidate.map(localItem => {
                if (touchedSet.has(localItem.id)) {
                  return localItem;
                }
                const bgItem = storedMap.get(localItem.id);
                if (!bgItem) return localItem;
                const localTs = Date.parse(localItem.updatedAt || localItem.createdAt || '') || 0;
                const bgTs = Date.parse(bgItem.updatedAt || bgItem.createdAt || '') || 0;
                return bgTs > localTs ? bgItem : localItem;
              });

              const existingIds = new Set(merged.map(r => r.id));
              for (const bgItem of storedHydrated) {
                if (!existingIds.has(bgItem.id) && !touchedSet.has(bgItem.id)) {
                  merged.unshift(bgItem);
                }
              }

              remindersRef.current = merged;
              setReminders(merged);
              await AsyncStorage.setItem(
                REMINDERS_STORAGE_KEY,
                JSON.stringify(merged),
              );
              return true;
            }
          }

          await AsyncStorage.setItem(
            REMINDERS_STORAGE_KEY,
            JSON.stringify(localCandidate),
          );
          return true;
        } catch {
          // Non-fatal persistence guard
          return false;
        }
      }).catch(() => false);
    },
    [],
  );

  const applySchedulePatch = useCallback(
    (reminderId: string, result: ScheduleReminderResult) => {
      if (deletedIdsRef.current.has(reminderId)) {
        ReminderNotificationService.cancelReminderNotifications({
          id: reminderId,
          notificationId: result.notificationId,
          snoozeNotificationId: result.snoozeNotificationId,
        }).catch(() => {});
        return;
      }
      setReminders(prev => {
        const next = prev.map(r =>
          r.id === reminderId
            ? {
                ...r,
                notificationId: result.notificationId || r.notificationId,
                snoozeNotificationId:
                  result.snoozeNotificationId !== undefined
                    ? result.snoozeNotificationId
                    : r.snoozeNotificationId,
                scheduleStatus: result.scheduleStatus,
              }
            : r,
        );
        remindersRef.current = next;
        persistWithBgReconciliation(next, [reminderId]);
        return next;
      });
    },
    [persistWithBgReconciliation],
  );

  const reloadAndSyncFromStorage = useCallback(
    async (forceReschedule: boolean) => {
      return enqueueReminderStorageOp(async () => {
        const now = new Date();
        const [storedRaw, bgAtRaw, permState] = await Promise.all([
          AsyncStorage.getItem(REMINDERS_STORAGE_KEY),
          AsyncStorage.getItem(REMINDERS_BG_UPDATED_AT_KEY),
          ReminderNotificationService.getPermissionState(),
        ]);

        if (bgAtRaw) {
          lastSeenBgUpdatedAtRef.current = Number(bgAtRaw) || 0;
        }

        setHasNotificationPermission(permState.notificationsGranted);
        if (permState.notificationStatus) {
          setNotificationStatus(permState.notificationStatus);
        }
        setHasExactAlarmPermission(permState.exactAlarmGranted);

        let hydrated: Reminder[] = remindersRef.current.map(r =>
          hydrateStoredReminder(r, now),
        );
        if (storedRaw !== null) {
          const parsed = JSON.parse(storedRaw);
          if (Array.isArray(parsed)) {
            hydrated = parsed
              .map(item => hydrateStoredReminder(item, now))
              .filter(r => !deletedIdsRef.current.has(r.id));
          }
        } else {
          hydrated = hydrated.filter(r => !deletedIdsRef.current.has(r.id));
        }

        const statusMap =
          await ReminderNotificationService.syncNotificationsWithStorage(
            hydrated,
            buildWarmBody,
            { forceReschedule },
          );

        const reconciled = hydrated.map(r => {
          if (r.done) return r;
          if (!permState.notificationsGranted) {
            return { ...r, scheduleStatus: 'notifications_off' as const };
          }
          if (statusMap[r.id]) {
            return { ...r, scheduleStatus: statusMap[r.id] };
          }
          return r;
        });

        remindersRef.current = reconciled;
        setReminders(reconciled);
        await AsyncStorage.setItem(
          REMINDERS_STORAGE_KEY,
          JSON.stringify(reconciled),
        );
      });
    },
    [],
  );

  // Cold launch hydration + force-reschedule recovery (restores AlarmManager after force-stop/reboot)
  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      try {
        const [voiceSettings, storedCatsRaw] = await Promise.all([
          VoiceSettingsService.getSettings(),
          AsyncStorage.getItem(REMINDER_CATEGORIES_STORAGE_KEY),
        ]);
        if (!mounted) return;
        voiceRemindersEnabledRef.current = voiceSettings.voiceRemindersEnabled;

        if (storedCatsRaw !== null) {
          const parsedCats: StoredReminderCustomCategory[] =
            JSON.parse(storedCatsRaw);
          if (Array.isArray(parsedCats)) {
            setCustomCategories(
              parsedCats.map(cat => ({
                ...cat,
                Icon: resolveReminderCategoryIcon(cat.iconKey),
                isCustom: true,
              })),
            );
          }
        }

        await ReminderVoiceScriptService.resolveAndCachePreferences().catch(
          () => {},
        );
        await reloadAndSyncFromStorage(true);
      } catch {
        // Safe fallback on corrupt storage
      } finally {
        if (mounted) {
          hasHydratedRef.current = true;
          setIsRemindersHydrated(true);
        }
      }
    };

    hydrate();
    return () => {
      mounted = false;
    };
  }, [reloadAndSyncFromStorage]);

  // Reload background actions, recheck permissions & reconcile triggers on return to foreground
  useEffect(() => {
    const handleAppState = async (nextState: AppStateStatus) => {
      if (nextState !== 'active' || !hasHydratedRef.current) return;
      const currentTzOffset = new Date().getTimezoneOffset();
      const tzChanged = currentTzOffset !== lastTzOffsetRef.current;
      lastTzOffsetRef.current = currentTzOffset;
      await reloadAndSyncFromStorage(tzChanged).catch(() => {});
    };

    const sub = AppState.addEventListener('change', handleAppState);
    return () => sub?.remove?.();
  }, [reloadAndSyncFromStorage]);

  const addReminder = useCallback(
    (data: AddReminderInput): Reminder | null => {
      if (!data.title.trim()) return null;
      const newRem = createReminderEntity(data);
      const optimisticList = [newRem, ...remindersRef.current];
      remindersRef.current = optimisticList;
      setReminders(optimisticList);
      persistWithBgReconciliation(optimisticList, [newRem.id]);

      ReminderNotificationService.scheduleReminder(
        newRem,
        buildWarmBody(newRem),
      )
        .then(async res => {
          const permState =
            await ReminderNotificationService.getPermissionState();
          setHasNotificationPermission(permState.notificationsGranted);
          if (permState.notificationStatus) {
            setNotificationStatus(permState.notificationStatus);
          }
          setHasExactAlarmPermission(permState.exactAlarmGranted);

          applySchedulePatch(newRem.id, res);
          showScheduleOutcomeToast(newRem, res.scheduleStatus);

          if (res.scheduleStatus === 'scheduled_exact' || res.scheduleStatus === 'scheduled_inexact') {
            ReminderVoiceScriptService.prewarmScript(newRem).catch(() => {});
          } else if (!permState.notificationsGranted) {
            const asked =
              await ReminderNotificationService.hasAskedPermissionBefore();
            if (!asked) {
              setPermissionSheetMode('notifications');
              setIsPermissionSheetVisible(true);
            }
          }
        })
        .catch(() => {
          applySchedulePatch(newRem.id, {
            notificationId: newRem.notificationId,
            snoozeNotificationId: null,
            scheduleStatus: 'not_scheduled',
          });
          showScheduleOutcomeToast(newRem, 'not_scheduled');
        });

      return newRem;
    },
    [applySchedulePatch, persistWithBgReconciliation],
  );

  const toggleReminder = useCallback(
    (id: string): Reminder | null => {
      const prevList = remindersRef.current;
      const previousItem = prevList.find(r => r.id === id);
      const outcome = applyReminderToggle(prevList, id, new Date());
      if (!outcome.changed || !outcome.target) return outcome.target;

      remindersRef.current = outcome.list;
      setReminders(outcome.list);
      const touched = outcome.spawned ? [id, outcome.spawned.id] : [id];
      const completedTitle = outcome.target.title;
      const completedAt = outcome.target.completedAt;
      const isCompleted = outcome.target.done;
      persistWithBgReconciliation(outcome.list, touched).then(saved => {
        if (saved && isCompleted) {
          emitCoinAward({
            actionKey: `reminder:${id}:${completedAt || 'done'}`,
            amount: COIN_RULES.REMINDER_COMPLETION,
            title: 'Reminder completed',
            subtitle: completedTitle,
          });
        }
      });

      if (outcome.target.done) {
        if (previousItem) {
          ReminderNotificationService.cancelReminderNotifications(
            previousItem,
          ).catch(() => {});
        }
        if (outcome.spawned) {
          const spawned = outcome.spawned;
          ReminderNotificationService.scheduleReminder(
            spawned,
            buildWarmBody(spawned),
          )
            .then(res => applySchedulePatch(spawned.id, res))
            .catch(() => {});
        }
      } else {
        const reopened = outcome.target;
        ReminderNotificationService.scheduleReminder(
          reopened,
          buildWarmBody(reopened),
        )
          .then(res => applySchedulePatch(reopened.id, res))
          .catch(() => {});
      }

      return outcome.target;
    },
    [applySchedulePatch, persistWithBgReconciliation],
  );

  const completeReminderFromNotification = useCallback(
    (id: string) => {
      enqueueReminderStorageOp(async () => {
        const now = new Date();
        let baseList = remindersRef.current;
        const storedRaw = await AsyncStorage.getItem(REMINDERS_STORAGE_KEY);
        if (storedRaw) {
          const parsed = JSON.parse(storedRaw);
          if (Array.isArray(parsed)) {
            baseList = parsed.map(item => hydrateStoredReminder(item, now));
          }
        }

        const existing = baseList.find(r => r.id === id);
        if (existing) {
          await ReminderNotificationService.cancelReminderNotifications(
            existing,
          );
        }

        const outcome = applyReminderComplete(baseList, id, now);
        if (!outcome.changed) {
          remindersRef.current = outcome.list;
          setReminders(outcome.list);
          return;
        }

        let finalList = outcome.list;
        if (outcome.spawned) {
          const res = await ReminderNotificationService.scheduleReminder(
            outcome.spawned,
            buildWarmBody(outcome.spawned),
          );
          finalList = finalList.map(item =>
            item.id === outcome.spawned?.id
              ? {
                  ...item,
                  notificationId: res.notificationId || item.notificationId,
                  scheduleStatus: res.scheduleStatus,
                }
              : item,
          );
        }

        remindersRef.current = finalList;
        setReminders(finalList);
        await AsyncStorage.setItem(
          REMINDERS_STORAGE_KEY,
          JSON.stringify(finalList),
        );
        emitCoinAward({
          actionKey: `reminder:${id}:${outcome.target?.completedAt || 'notif'}`,
          amount: COIN_RULES.REMINDER_COMPLETION,
          title: 'Reminder completed',
          subtitle: outcome.target?.title,
        });
      }).catch(() => {});
    },
    [],
  );

  const updateReminder = useCallback(
    (
      id: string,
      updates: Partial<Omit<Reminder, 'id'>>,
    ): Reminder | null => {
      const prevList = remindersRef.current;
      const existing = prevList.find(r => r.id === id);
      if (!existing) return null;

      const scheduleChanged =
        (updates.scheduledDate !== undefined &&
          updates.scheduledDate !== existing.scheduledDate) ||
        (updates.scheduledTime !== undefined &&
          updates.scheduledTime !== existing.scheduledTime);

      const normalizedUpdates: Partial<Omit<Reminder, 'id'>> = {
        ...updates,
        ...(scheduleChanged && updates.snoozedUntil === undefined
          ? { snoozedUntil: null, snoozeNotificationId: null }
          : {}),
      };

      const optimisticUpdated = updateReminderEntity(
        existing,
        normalizedUpdates,
        new Date(),
      );
      const nextList = prevList.map(r => (r.id === id ? optimisticUpdated : r));
      remindersRef.current = nextList;
      setReminders(nextList);

      enqueueReminderStorageOp(async () => {
        try {
          const [bgAtRaw, storedRaw] = await Promise.all([
            AsyncStorage.getItem(REMINDERS_BG_UPDATED_AT_KEY),
            AsyncStorage.getItem(REMINDERS_STORAGE_KEY),
          ]);
          const bgAt = bgAtRaw ? Number(bgAtRaw) || 0 : 0;
          const now = new Date();

          let baseList = nextList;
          let targetBase = optimisticUpdated;

          if (storedRaw) {
            const parsed = JSON.parse(storedRaw);
            if (Array.isArray(parsed)) {
              const storedHydrated = parsed.map(item =>
                hydrateStoredReminder(item, now),
              );
              const storedMatch = storedHydrated.find(r => r.id === id);
              const storedTs = storedMatch
                ? Date.parse(storedMatch.updatedAt || storedMatch.createdAt || '') || 0
                : 0;
              const existingTs =
                Date.parse(existing.updatedAt || existing.createdAt || '') || 0;

              if (
                storedMatch &&
                (bgAt > lastSeenBgUpdatedAtRef.current || storedTs > existingTs)
              ) {
                lastSeenBgUpdatedAtRef.current = Math.max(
                  lastSeenBgUpdatedAtRef.current,
                  bgAt,
                );
                // Merge field edits onto newer background state so background Complete/Snooze is preserved
                const mergedUpdates: Partial<Omit<Reminder, 'id'>> = {
                  ...normalizedUpdates,
                  ...(updates.done === undefined && storedMatch.done
                    ? {
                        done: storedMatch.done,
                        completedAt: storedMatch.completedAt,
                        nextOccurrenceId: storedMatch.nextOccurrenceId,
                      }
                    : {}),
                  ...(updates.snoozedUntil === undefined &&
                  !scheduleChanged &&
                  storedMatch.snoozedUntil
                    ? {
                        snoozedUntil: storedMatch.snoozedUntil,
                        snoozeNotificationId: storedMatch.snoozeNotificationId,
                      }
                    : {}),
                };
                targetBase = updateReminderEntity(storedMatch, mergedUpdates, now);
                baseList = storedHydrated.map(r => (r.id === id ? targetBase : r));
              }
            }
          }

          await ReminderNotificationService.cancelReminderNotifications(existing);
          if (targetBase.notificationId !== existing.notificationId) {
            await ReminderNotificationService.cancelReminderNotifications(targetBase);
          }

          let committed = targetBase;
          if (!committed.done && committed.status !== 'dismissed') {
            const res = await ReminderNotificationService.scheduleReminder(
              committed,
              buildWarmBody(committed),
            );
            committed = {
              ...committed,
              notificationId: res.notificationId || committed.notificationId,
              snoozeNotificationId:
                res.snoozeNotificationId !== undefined
                  ? res.snoozeNotificationId
                  : committed.snoozeNotificationId,
              scheduleStatus: res.scheduleStatus,
            };
            showScheduleOutcomeToast(committed, res.scheduleStatus);
          }

          const finalList = baseList.map(r => (r.id === id ? committed : r));
          remindersRef.current = finalList;
          setReminders(finalList);
          await AsyncStorage.setItem(
            REMINDERS_STORAGE_KEY,
            JSON.stringify(finalList),
          );
        } catch {
          // Safe persistence fallback
        }
      }).catch(() => {});

      return optimisticUpdated;
    },
    [],
  );

  const deleteReminder = useCallback(
    (id: string): Promise<void> => {
      deletedIdsRef.current.add(id);
      const targetSnapshot = remindersRef.current.find(r => r.id === id);
      const nextList = remindersRef.current.filter(r => r.id !== id);
      remindersRef.current = nextList;
      setReminders(nextList);

      return enqueueReminderStorageOp(async () => {
        try {
          const [bgAtRaw, storedRaw] = await Promise.all([
            AsyncStorage.getItem(REMINDERS_BG_UPDATED_AT_KEY),
            AsyncStorage.getItem(REMINDERS_STORAGE_KEY),
          ]);
          const bgAt = bgAtRaw ? Number(bgAtRaw) || 0 : 0;
          if (bgAt > lastSeenBgUpdatedAtRef.current) {
            lastSeenBgUpdatedAtRef.current = bgAt;
          }

          let baseList = nextList;
          let storedTarget: Reminder | undefined;

          if (storedRaw) {
            const parsed = JSON.parse(storedRaw);
            if (Array.isArray(parsed)) {
              const now = new Date();
              const storedHydrated = parsed.map(item =>
                hydrateStoredReminder(item, now),
              );
              storedTarget = storedHydrated.find(r => r.id === id);
              baseList = storedHydrated.filter(
                r => r.id !== id && !deletedIdsRef.current.has(r.id),
              );
            }
          }

          if (targetSnapshot) {
            await ReminderNotificationService.cancelReminderNotifications(
              targetSnapshot,
            );
          }
          if (
            storedTarget &&
            (storedTarget.notificationId !== targetSnapshot?.notificationId ||
              storedTarget.snoozeNotificationId !==
                targetSnapshot?.snoozeNotificationId)
          ) {
            await ReminderNotificationService.cancelReminderNotifications(
              storedTarget,
            );
          }
          if (!targetSnapshot && !storedTarget) {
            await ReminderNotificationService.cancelReminderNotifications({
              id,
              notificationId: undefined,
              snoozeNotificationId: undefined,
            });
          }

          remindersRef.current = baseList;
          setReminders(baseList);
          await AsyncStorage.setItem(
            REMINDERS_STORAGE_KEY,
            JSON.stringify(baseList),
          );
        } catch {
          // Non-fatal persistence guard
        }
      });
    },
    [],
  );

  const snoozeReminder = useCallback(
    async (id: string, offsetMinutes: number): Promise<Reminder | null> => {
      const prevList = remindersRef.current;
      const outcome = applyReminderSnooze(prevList, id, offsetMinutes, new Date());
      if (!outcome.changed || !outcome.target) return null;

      remindersRef.current = outcome.list;
      setReminders(outcome.list);
      persistWithBgReconciliation(outcome.list, [id]);

      const res = await ReminderNotificationService.scheduleReminder(
        outcome.target,
        buildWarmBody(outcome.target),
      );
      applySchedulePatch(id, res);

      return {
        ...outcome.target,
        notificationId: res.notificationId || outcome.target.notificationId,
        snoozeNotificationId:
          res.snoozeNotificationId ?? outcome.target.snoozeNotificationId,
        scheduleStatus: res.scheduleStatus,
      };
    },
    [applySchedulePatch, persistWithBgReconciliation],
  );

  const rescheduleReminder = useCallback(
    (
      id: string,
      scheduledDate: string,
      scheduledTime?: string,
    ): Reminder | null => {
      const updates: Partial<Omit<Reminder, 'id'>> = {
        scheduledDate,
        snoozedUntil: null,
        snoozeNotificationId: null,
        done: false,
      };
      if (scheduledTime) {
        updates.scheduledTime = scheduledTime;
      }
      return updateReminder(id, updates);
    },
    [updateReminder],
  );

  const rescheduleOverdueToToday = useCallback(
    (targetIds?: string[]): number => {
      const now = new Date();
      const todayISO = toLocalISODate(now);
      const displayToday = formatDisplayDate(todayISO, todayISO);
      const idsSet = targetIds ? new Set(targetIds) : null;
      let movedCount = 0;
      const touchedIds: string[] = [];
      const toReschedule: { prev: Reminder; next: Reminder }[] = [];

      const nextList = remindersRef.current.map(r => {
        if (r.done) return r;
        if (idsSet && !idsSet.has(r.id)) return r;
        const dt = getReminderScheduledDateTime(r);
        if (!dt || dt.getTime() >= now.getTime()) return r;

        movedCount += 1;
        touchedIds.push(r.id);

        const candidateToday = updateReminderEntity(
          r,
          { scheduledDate: todayISO, snoozedUntil: null, snoozeNotificationId: null },
          now,
        );
        const candidateDt = getReminderScheduledDateTime(candidateToday);
        const finalTime =
          candidateDt && candidateDt.getTime() <= now.getTime()
            ? getDefaultReminderTime24h(now)
            : r.scheduledTime;

        const updated = updateReminderEntity(
          r,
          {
            scheduledDate: todayISO,
            date: displayToday,
            scheduledTime: finalTime,
            time: format24hTo12h(finalTime),
            snoozedUntil: null,
            snoozeNotificationId: null,
          },
          now,
        );
        toReschedule.push({ prev: r, next: updated });
        return updated;
      });

      if (movedCount > 0) {
        remindersRef.current = nextList;
        setReminders(nextList);
        persistWithBgReconciliation(nextList, touchedIds);

        toReschedule.forEach(({ prev, next }) => {
          ReminderNotificationService.cancelReminderNotifications(prev)
            .then(() =>
              ReminderNotificationService.scheduleReminder(
                next,
                buildWarmBody(next),
              ),
            )
            .then(res => applySchedulePatch(next.id, res))
            .catch(() => {});
        });
      }

      return movedCount;
    },
    [applySchedulePatch, persistWithBgReconciliation],
  );

  const completeAllReminders = useCallback(
    (targetIds?: string[]): number => {
      const now = new Date();
      const idsSet = targetIds ? new Set(targetIds) : null;
      let workingList = remindersRef.current;
      const touchedIds: string[] = [];
      const toCancel: Reminder[] = [];
      const toSchedule: Reminder[] = [];
      let completedCount = 0;

      const candidateIds = workingList
        .filter(r => !r.done && (!idsSet || idsSet.has(r.id)))
        .map(r => r.id);

      for (const cid of candidateIds) {
        const before = workingList.find(r => r.id === cid);
        const outcome = applyReminderComplete(workingList, cid, now);
        if (outcome.changed) {
          workingList = outcome.list;
          completedCount += 1;
          touchedIds.push(cid);
          if (before) toCancel.push(before);
          if (outcome.spawned) {
            touchedIds.push(outcome.spawned.id);
            toSchedule.push(outcome.spawned);
          }
        }
      }

      if (completedCount > 0) {
        remindersRef.current = workingList;
        setReminders(workingList);
        const countSnapshot = completedCount;
        persistWithBgReconciliation(workingList, touchedIds).then(saved => {
          if (saved) {
            emitCoinAward({
              actionKey: `reminders_bulk:${now.getTime()}:${countSnapshot}`,
              amount: countSnapshot * COIN_RULES.REMINDER_COMPLETION,
              title:
                countSnapshot === 1
                  ? 'Reminder completed'
                  : `${countSnapshot} reminders acknowledged`,
            });
          }
        });

        toCancel.forEach(item => {
          ReminderNotificationService.cancelReminderNotifications(item).catch(
            () => {},
          );
        });
        toSchedule.forEach(item => {
          ReminderNotificationService.scheduleReminder(
            item,
            buildWarmBody(item),
          )
            .then(res => applySchedulePatch(item.id, res))
            .catch(() => {});
        });
      }

      return completedCount;
    },
    [applySchedulePatch, persistWithBgReconciliation],
  );

  const restoreAllReminders = useCallback(
    (targetIds?: string[]): number => {
      const now = new Date();
      const idsSet = targetIds ? new Set(targetIds) : null;
      let workingList = remindersRef.current;
      const touchedIds: string[] = [];
      const toSchedule: Reminder[] = [];
      let restoredCount = 0;

      const candidateIds = workingList
        .filter(r => r.done && (!idsSet || idsSet.has(r.id)))
        .map(r => r.id);

      for (const cid of candidateIds) {
        const outcome = applyReminderReopen(workingList, cid, now);
        if (outcome.changed && outcome.target) {
          workingList = outcome.list;
          restoredCount += 1;
          touchedIds.push(cid);
          toSchedule.push(outcome.target);
        }
      }

      if (restoredCount > 0) {
        remindersRef.current = workingList;
        setReminders(workingList);
        persistWithBgReconciliation(workingList, touchedIds);

        toSchedule.forEach(item => {
          ReminderNotificationService.scheduleReminder(
            item,
            buildWarmBody(item),
          )
            .then(res => applySchedulePatch(item.id, res))
            .catch(() => {});
        });
      }

      return restoredCount;
    },
    [applySchedulePatch, persistWithBgReconciliation],
  );

  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    const granted = await ReminderNotificationService.requestPermission();
    const state = await ReminderNotificationService.getPermissionState();
    setHasNotificationPermission(state.notificationsGranted);
    setHasExactAlarmPermission(state.exactAlarmGranted);
    setIsPermissionSheetVisible(false);
    if (granted) {
      await reloadAndSyncFromStorage(true);
    }
    return granted;
  }, [reloadAndSyncFromStorage]);

  const openNotificationSettings = useCallback(async () => {
    setIsPermissionSheetVisible(false);
    await ReminderNotificationService.openNotificationSettings();
  }, []);

  const openAlarmPermissionSettings = useCallback(async () => {
    setIsPermissionSheetVisible(false);
    await ReminderNotificationService.openAlarmPermissionSettings();
  }, []);

  const dismissPermissionSheet = useCallback(() => {
    setIsPermissionSheetVisible(false);
  }, []);

  const openPermissionSheet = useCallback((mode?: PermissionSheetMode) => {
    if (mode) {
      setPermissionSheetMode(mode);
    } else {
      setPermissionSheetMode(
        hasNotificationPermission ? 'exact_alarm' : 'notifications',
      );
    }
    setIsPermissionSheetVisible(true);
  }, [hasNotificationPermission]);

  const openReminderModal = useCallback((prefill?: ReminderModalPrefill) => {
    setReminderModalPrefill(prefill || null);
    setIsReminderModalOpen(true);
  }, []);

  const closeReminderModal = useCallback(() => {
    setIsReminderModalOpen(false);
    setReminderModalPrefill(null);
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    const serializable: StoredReminderCustomCategory[] = customCategories.map(
      cat => ({
        id: cat.id,
        label: cat.label,
        bgColor: cat.bgColor,
        borderColor: cat.borderColor,
        shadowColor: cat.shadowColor,
        accentColor: cat.accentColor,
        checkColor: cat.checkColor,
        badgeVariant: cat.badgeVariant,
        iconKey: cat.iconKey,
      }),
    );
    AsyncStorage.setItem(
      REMINDER_CATEGORIES_STORAGE_KEY,
      JSON.stringify(serializable),
    ).catch(() => {});
  }, [customCategories]);

  const reminderCategories = useMemo(
    () => [...DEFAULT_REMINDER_CATEGORIES, ...customCategories],
    [customCategories],
  );

  const addReminderCategory = useCallback(
    (
      cat: Omit<ReminderCategoryItem, 'iconKey' | 'Icon'> & {
        iconKey?: ReminderCategoryIconKey;
        Icon?: React.ComponentType<any>;
      },
    ): ReminderCategoryItem => {
      const iconKey = cat.iconKey || inferReminderCategoryIconKey(cat.Icon);
      const normalizedId = (cat.id || `custom_${Date.now()}`)
        .trim()
        .toLowerCase();
      const nextCategory: ReminderCategoryItem = {
        ...cat,
        id: normalizedId,
        iconKey,
        Icon: cat.Icon || resolveReminderCategoryIcon(iconKey),
        isCustom: true,
      };
      setCustomCategories(prev => {
        if (prev.some(existing => existing.id === nextCategory.id)) {
          return prev;
        }
        return [...prev, nextCategory];
      });
      return nextCategory;
    },
    [],
  );

  // Foreground Notifee event listener + voice delivery
  useEffect(() => {
    const deliverReminderVoice = async (reminder: Reminder): Promise<void> => {
      if (isSpeakingReminderRef.current) return;
      if (AudioSessionCoordinator.isSiaBusy()) return;
      if (
        !AudioSessionCoordinator.acquire('reminder', () => {
          RegiusSpeechService.stop().catch(() => {});
        })
      ) {
        return;
      }
      try {
        const settings = await VoiceSettingsService.getSettings();
        if (!settings.voiceRemindersEnabled || !settings.autoSpeakReplies) return;
        if (AudioSessionCoordinator.isSiaBusy()) return;

        isSpeakingReminderRef.current = true;
        // Half-duplex safety: 200ms audio session handoff before playback
        await new Promise<void>(resolve => setTimeout(resolve, 200));

        if (AudioSessionCoordinator.isSiaBusy()) return;

        const script = ReminderVoiceScriptService.generateScript(reminder);
        await RegiusSpeechService.speakResponse(script);
      } catch {
        // Non-fatal — notification was already delivered
      } finally {
        isSpeakingReminderRef.current = false;
        AudioSessionCoordinator.release('reminder');
      }
    };

    const unsubscribe = ReminderNotificationService.setupForegroundHandler({
      onDelivered: (reminderId, title, body) => {
        Toast.show({
          type: 'info',
          text1: title,
          text2: body || 'Scheduled reminder alert',
        });

        const reminder = remindersRef.current.find(r => r.id === reminderId);
        if (
          reminder &&
          reminder.voiceNudge &&
          voiceRemindersEnabledRef.current &&
          !reminder.done
        ) {
          voiceDeliveryQueueRef.current = voiceDeliveryQueueRef.current
            .then(() => deliverReminderVoice(reminder))
            .catch(() => {});
        }
      },
      onPressReminder: reminderId => {
        if (navigationRef.isReady()) {
          (navigationRef as any).navigate('ReminderDetailsScreen', {
            reminderId,
          });
        }
      },
      onActionComplete: reminderId => {
        completeReminderFromNotification(reminderId);
      },
      onActionSnooze: (reminderId, minutes) => {
        snoozeReminder(reminderId, minutes);
      },
    });
    return unsubscribe;
  }, [completeReminderFromNotification, snoozeReminder]);

  const value = useMemo<ReminderContextType>(
    () => ({
      reminders,
      isRemindersHydrated,
      hasNotificationPermission,
      notificationStatus,
      hasExactAlarmPermission,
      isPermissionSheetVisible,
      permissionSheetMode,
      addReminder,
      toggleReminder,
      updateReminder,
      deleteReminder,
      snoozeReminder,
      rescheduleReminder,
      rescheduleOverdueToToday,
      completeAllReminders,
      restoreAllReminders,
      requestNotificationPermission,
      openNotificationSettings,
      openAlarmPermissionSettings,
      dismissPermissionSheet,
      openPermissionSheet,
      isReminderModalOpen,
      reminderModalPrefill,
      openReminderModal,
      closeReminderModal,
      reminderCategories,
      addReminderCategory,
    }),
    [
      reminders,
      isRemindersHydrated,
      hasNotificationPermission,
      notificationStatus,
      hasExactAlarmPermission,
      isPermissionSheetVisible,
      permissionSheetMode,
      addReminder,
      toggleReminder,
      updateReminder,
      deleteReminder,
      snoozeReminder,
      rescheduleReminder,
      rescheduleOverdueToToday,
      completeAllReminders,
      restoreAllReminders,
      requestNotificationPermission,
      openNotificationSettings,
      openAlarmPermissionSettings,
      dismissPermissionSheet,
      openPermissionSheet,
      isReminderModalOpen,
      reminderModalPrefill,
      openReminderModal,
      closeReminderModal,
      reminderCategories,
      addReminderCategory,
    ],
  );

  return (
    <ReminderContext.Provider value={value}>
      {children}
    </ReminderContext.Provider>
  );
};

export const useReminders = () => useContext(ReminderContext);
