export type EncouragementState =
  | 'all_milestones_completed'
  | 'milestone_unlocked'
  | 'returning_after_break'
  | 'approaching_next_milestone'
  | 'first_task_completed'
  | 'meaningful_progress'
  | 'no_completed_tasks'
  | 'new_user';

export interface EncouragementInput {
  completedTasksCount: number;
  completedRemindersCount?: number;
  habitsFollowedCount?: number;
  totalCoins: number;
  tierProgress: number;
  hasNextTier: boolean;
  justUnlockedMilestone?: boolean;
  isReturningAfterBreak?: boolean;
}

export interface EncouragementResult {
  state: EncouragementState;
  message: string;
}

const ENCOURAGEMENT_MESSAGES: Record<EncouragementState, string> = {
  all_milestones_completed: "Look at everything you've accomplished.",
  milestone_unlocked: 'A moment worth celebrating.',
  returning_after_break: 'Welcome back. Ready when you are.',
  approaching_next_milestone: 'Your next milestone is getting closer.',
  first_task_completed: 'Your first step. Well done!',
  meaningful_progress: "Look how far you've come.",
  no_completed_tasks: 'Every small step matters.',
  new_user: 'Your journey starts here.',
};

/**
 * Deterministic encouragement message resolver with explicit precedence.
 * Never fabricates streaks, rankings, or unverified accomplishments.
 */
export function resolveEncouragementMessage(
  input: EncouragementInput,
): EncouragementResult {
  const safeTasks = Math.max(0, input.completedTasksCount || 0);
  const safeReminders = Math.max(0, input.completedRemindersCount || 0);
  const safeHabits = Math.max(0, input.habitsFollowedCount || 0);
  const safeCoins = Math.max(0, input.totalCoins || 0);
  const safeProgress = Number.isFinite(input.tierProgress)
    ? Math.min(1, Math.max(0, input.tierProgress))
    : 0;

  if (!input.hasNextTier && safeCoins > 0) {
    return {
      state: 'all_milestones_completed',
      message: ENCOURAGEMENT_MESSAGES.all_milestones_completed,
    };
  }

  if (input.justUnlockedMilestone) {
    return {
      state: 'milestone_unlocked',
      message: ENCOURAGEMENT_MESSAGES.milestone_unlocked,
    };
  }

  if (input.isReturningAfterBreak) {
    return {
      state: 'returning_after_break',
      message: ENCOURAGEMENT_MESSAGES.returning_after_break,
    };
  }

  if (input.hasNextTier && safeCoins > 0 && safeProgress >= 0.75) {
    return {
      state: 'approaching_next_milestone',
      message: ENCOURAGEMENT_MESSAGES.approaching_next_milestone,
    };
  }

  if (safeTasks === 1 && safeReminders === 0 && safeHabits === 0) {
    return {
      state: 'first_task_completed',
      message: ENCOURAGEMENT_MESSAGES.first_task_completed,
    };
  }

  if (safeTasks >= 2 || safeCoins > 0) {
    return {
      state: 'meaningful_progress',
      message: ENCOURAGEMENT_MESSAGES.meaningful_progress,
    };
  }

  if (safeTasks === 0 && (safeReminders > 0 || safeHabits > 0)) {
    return {
      state: 'no_completed_tasks',
      message: ENCOURAGEMENT_MESSAGES.no_completed_tasks,
    };
  }

  return {
    state: 'new_user',
    message: ENCOURAGEMENT_MESSAGES.new_user,
  };
}
