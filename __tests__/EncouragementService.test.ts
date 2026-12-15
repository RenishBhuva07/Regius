import { resolveEncouragementMessage } from '../src/Services/Milestone/EncouragementService';

describe('EncouragementService', () => {
  it('returns new_user message when no activity exists', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 0,
      completedRemindersCount: 0,
      habitsFollowedCount: 0,
      totalCoins: 0,
      tierProgress: 0,
      hasNextTier: true,
    });
    expect(result.state).toBe('new_user');
    expect(result.message).toBe('Your journey starts here.');
  });

  it('returns no_completed_tasks when tasks are 0 but reminders or habits exist', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 0,
      completedRemindersCount: 1,
      habitsFollowedCount: 0,
      totalCoins: 0,
      tierProgress: 0,
      hasNextTier: true,
    });
    expect(result.state).toBe('no_completed_tasks');
    expect(result.message).toBe('Every small step matters.');
  });

  it('returns first_task_completed when exactly 1 task is completed', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 1,
      completedRemindersCount: 0,
      habitsFollowedCount: 0,
      totalCoins: 15,
      tierProgress: 0.6,
      hasNextTier: true,
    });
    expect(result.state).toBe('first_task_completed');
    expect(result.message).toBe('Your first step. Well done!');
  });

  it('returns meaningful_progress for multiple tasks or coins', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 3,
      totalCoins: 45,
      tierProgress: 0.27,
      hasNextTier: true,
    });
    expect(result.state).toBe('meaningful_progress');
    expect(result.message).toBe("Look how far you've come.");
  });

  it('returns approaching_next_milestone when tierProgress >= 0.75', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 5,
      totalCoins: 85,
      tierProgress: 0.8,
      hasNextTier: true,
    });
    expect(result.state).toBe('approaching_next_milestone');
    expect(result.message).toBe('Your next milestone is getting closer.');
  });

  it('prioritizes returning_after_break over approaching_next_milestone and progress', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 5,
      totalCoins: 85,
      tierProgress: 0.9,
      hasNextTier: true,
      isReturningAfterBreak: true,
    });
    expect(result.state).toBe('returning_after_break');
    expect(result.message).toBe('Welcome back. Ready when you are.');
  });

  it('prioritizes milestone_unlocked over returning_after_break', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 5,
      totalCoins: 100,
      tierProgress: 0,
      hasNextTier: true,
      isReturningAfterBreak: true,
      justUnlockedMilestone: true,
    });
    expect(result.state).toBe('milestone_unlocked');
    expect(result.message).toBe('A moment worth celebrating.');
  });

  it('prioritizes all_milestones_completed when hasNextTier is false and coins > 0', () => {
    const result = resolveEncouragementMessage({
      completedTasksCount: 50,
      totalCoins: 2400,
      tierProgress: 1,
      hasNextTier: false,
      justUnlockedMilestone: true,
    });
    expect(result.state).toBe('all_milestones_completed');
    expect(result.message).toBe("Look at everything you've accomplished.");
  });

  it('is deterministic across repeated calls with identical input', () => {
    const input = {
      completedTasksCount: 4,
      totalCoins: 60,
      tierProgress: 0.47,
      hasNextTier: true,
    };
    expect(resolveEncouragementMessage(input)).toEqual(
      resolveEncouragementMessage(input),
    );
  });
});
