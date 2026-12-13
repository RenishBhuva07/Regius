import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import {
  MilestoneTier,
  MILESTONE_START,
  MILESTONE_TIERS,
  MilestoneService,
  COIN_RULES,
  MAX_HABIT_STREAK_BONUS_COINS,
  MilestoneProgressData,
  DEFAULT_PROGRESS_DATA,
} from '../Services/Milestone/MilestoneService';
import { registerMilestoneTotalReader } from '../Services/Milestone/CoinRewardFeedback';

export type { MilestoneTier };
import { useTaskReminder } from './TaskReminderContext';
import { useReminders } from './ReminderContext';
import { usePremium } from './PremiumContext';
import { navigate, goBack } from '../Navigators/Navigator';

interface MilestoneContextType {
  totalCoins: number;
  currentTier: MilestoneTier;
  nextTier: MilestoneTier | null;
  tierProgress: number; // 0.0 to 1.0
  currentInTier: number;
  requiredForTier: number;
  completedTasksCount: number;
  completedRemindersCount: number;
  habitsFollowedCount: number;
  isThemeUnlocked: (themeId: string) => boolean;
  isFeatureUnlocked: (featureId: string) => boolean;
  recordTaskAction: () => void;
  recordReminderAction: () => void;
  recordHabitAction: (streakBonus?: number) => void;
  isMilestoneModalVisible: boolean;
  openMilestoneModal: () => void;
  closeMilestoneModal: () => void;
  openMilestones: () => void;
  closeMilestones: () => void;
  allTiers: MilestoneTier[];
  isProgressLoaded: boolean;
}

const MilestoneContext = createContext<MilestoneContextType>({
  totalCoins: 0,
  currentTier: MILESTONE_START,
  nextTier: MILESTONE_TIERS[0],
  tierProgress: 0,
  currentInTier: 0,
  requiredForTier: MILESTONE_TIERS[0].minCoins,
  completedTasksCount: 0,
  completedRemindersCount: 0,
  habitsFollowedCount: 0,
  isThemeUnlocked: () => true,
  isFeatureUnlocked: () => true,
  recordTaskAction: () => {},
  recordReminderAction: () => {},
  recordHabitAction: () => {},
  isMilestoneModalVisible: false,
  openMilestoneModal: () => {},
  closeMilestoneModal: () => {},
  openMilestones: () => {},
  closeMilestones: () => {},
  allTiers: MILESTONE_TIERS,
  isProgressLoaded: true,
});

export const MilestoneProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { tasks, habits } = useTaskReminder();
  const { reminders } = useReminders();
  const { isPremium } = usePremium();

  const [persistentData, setPersistentData] = useState<MilestoneProgressData>(
    DEFAULT_PROGRESS_DATA,
  );
  const [isProgressLoaded, setIsProgressLoaded] = useState(false);
  const [isMilestoneModalVisible, setIsMilestoneModalVisible] = useState(false);

  // Load persisted progress on mount
  useEffect(() => {
    let isMounted = true;
    MilestoneService.loadProgressData()
      .then(data => {
        if (isMounted) {
          setPersistentData(data);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsProgressLoaded(true);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Calculate live counts
  const liveTasksDone = useMemo(
    () => tasks.filter(t => t.done).length,
    [tasks],
  );
  const liveRemindersDone = useMemo(
    () => reminders.filter(r => r.done).length,
    [reminders],
  );
  const liveHabitsDone = useMemo(
    () => habits.filter(h => h.completed).length,
    [habits],
  );

  // Calculate total counts
  const completedTasksCount =
    liveTasksDone + persistentData.historicalTasksCompleted;
  const completedRemindersCount =
    liveRemindersDone + persistentData.historicalRemindersCompleted;
  const habitsFollowedCount =
    liveHabitsDone + persistentData.historicalHabitsCompleted;

  // Streak bonus from completed habits
  const habitStreakBonus = useMemo(() => {
    return habits
      .filter(h => h.completed)
      .reduce(
        (sum, h) =>
          sum +
          Math.min(
            h.streak * COIN_RULES.HABIT_STREAK_BONUS_PER_DAY,
            MAX_HABIT_STREAK_BONUS_COINS,
          ),
        0,
      );
  }, [habits]);

  // Compute total Regius Coins
  const totalCoins = useMemo(() => {
    const taskCoins = completedTasksCount * COIN_RULES.TASK_COMPLETION;
    const reminderCoins =
      completedRemindersCount * COIN_RULES.REMINDER_COMPLETION;
    const habitCoins = habitsFollowedCount * COIN_RULES.HABIT_CHECKIN;
    return (
      taskCoins +
      reminderCoins +
      habitCoins +
      habitStreakBonus +
      persistentData.bonusCoins
    );
  }, [
    completedTasksCount,
    completedRemindersCount,
    habitsFollowedCount,
    habitStreakBonus,
    persistentData.bonusCoins,
  ]);

  const totalCoinsRef = useRef(totalCoins);
  totalCoinsRef.current = totalCoins;

  useEffect(() => {
    registerMilestoneTotalReader(() => totalCoinsRef.current);
    return () => {
      registerMilestoneTotalReader(null);
    };
  }, []);

  // Current tier & next tier
  const currentTier = useMemo(
    () => MilestoneService.getTierByCoins(totalCoins),
    [totalCoins],
  );
  const nextTier = useMemo(
    () => MilestoneService.getNextTier(currentTier.level),
    [currentTier.level],
  );

  // Progress metrics within current tier
  const {
    progress: tierProgress,
    currentInTier,
    requiredForTier,
  } = useMemo(
    () => MilestoneService.calculateTierProgress(totalCoins, currentTier),
    [totalCoins, currentTier],
  );

  const isThemeUnlocked = useCallback(
    (themeId: string) => {
      return MilestoneService.isThemeUnlocked(
        themeId,
        currentTier.level,
        isPremium,
      );
    },
    [currentTier.level, isPremium],
  );

  const isFeatureUnlocked = useCallback(
    (featureId: string) => {
      return MilestoneService.isFeatureUnlocked(
        featureId,
        currentTier.level,
        isPremium,
      );
    },
    [currentTier.level, isPremium],
  );

  const recordTaskAction = useCallback(() => {
    setPersistentData(prev => {
      const next = {
        ...prev,
        historicalTasksCompleted: prev.historicalTasksCompleted + 1,
      };
      MilestoneService.saveProgressData(next);
      return next;
    });
  }, []);

  const recordReminderAction = useCallback(() => {
    setPersistentData(prev => {
      const next = {
        ...prev,
        historicalRemindersCompleted: prev.historicalRemindersCompleted + 1,
      };
      MilestoneService.saveProgressData(next);
      return next;
    });
  }, []);

  const recordHabitAction = useCallback((streakBonus = 0) => {
    setPersistentData(prev => {
      const next = {
        ...prev,
        historicalHabitsCompleted: prev.historicalHabitsCompleted + 1,
        bonusCoins: prev.bonusCoins + streakBonus,
      };
      MilestoneService.saveProgressData(next);
      return next;
    });
  }, []);

  const openMilestoneModal = useCallback(() => {
    setIsMilestoneModalVisible(true);
    navigate('MilestoneRoadmapScreen');
  }, []);

  const closeMilestoneModal = useCallback(() => {
    setIsMilestoneModalVisible(false);
    goBack();
  }, []);

  const value = useMemo(
    () => ({
      totalCoins,
      currentTier,
      nextTier,
      tierProgress,
      currentInTier,
      requiredForTier,
      completedTasksCount,
      completedRemindersCount,
      habitsFollowedCount,
      isThemeUnlocked,
      isFeatureUnlocked,
      recordTaskAction,
      recordReminderAction,
      recordHabitAction,
      isMilestoneModalVisible,
      openMilestoneModal,
      closeMilestoneModal,
      openMilestones: openMilestoneModal,
      closeMilestones: closeMilestoneModal,
      allTiers: MILESTONE_TIERS,
      isProgressLoaded,
    }),
    [
      totalCoins,
      currentTier,
      nextTier,
      tierProgress,
      currentInTier,
      requiredForTier,
      completedTasksCount,
      completedRemindersCount,
      habitsFollowedCount,
      isThemeUnlocked,
      isFeatureUnlocked,
      recordTaskAction,
      recordReminderAction,
      recordHabitAction,
      isMilestoneModalVisible,
      openMilestoneModal,
      closeMilestoneModal,
      isProgressLoaded,
    ],
  );

  return (
    <MilestoneContext.Provider value={value}>
      {children}
    </MilestoneContext.Provider>
  );
};

export const useMilestones = () => useContext(MilestoneContext);
