jest.mock('react-native-track-player', () => ({
  setupPlayer: jest.fn().mockResolvedValue(undefined),
  updateOptions: jest.fn().mockResolvedValue(undefined),
  add: jest.fn().mockResolvedValue(undefined),
  play: jest.fn().mockResolvedValue(undefined),
  pause: jest.fn().mockResolvedValue(undefined),
  stop: jest.fn().mockResolvedValue(undefined),
  reset: jest.fn().mockResolvedValue(undefined),
  getState: jest.fn().mockResolvedValue('idle'),
  getProgress: jest.fn().mockResolvedValue({ position: 0, duration: 80 }),
  addEventListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  registerPlaybackService: jest.fn(),
  Capability: { Play: 'play', Pause: 'pause', Stop: 'stop' },
  Event: {
    PlaybackState: 'playback-state',
    PlaybackTrackChanged: 'playback-track-changed',
    PlaybackQueueEnded: 'playback-queue-ended',
    PlaybackError: 'playback-error',
  },
  State: {
    None: 'none',
    Ready: 'ready',
    Playing: 'playing',
    Paused: 'paused',
    Stopped: 'stopped',
    Buffering: 'buffering',
    Connecting: 'connecting',
  },
}));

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

import { HabitsScreen } from '../src/Screens/Habits/HabitsScreen';
import { HabitDetailsScreen } from '../src/Screens/Habits/HabitDetailsScreen';
import { HabitConsistencyBento } from '../src/Screens/Habits/Components/HabitConsistencyBento';
import { HabitCategoryFilters } from '../src/Screens/Habits/Components/HabitCategoryFilters';
import { HabitItemCard } from '../src/Screens/Habits/Components/HabitItemCard';
import { HabitSectionBackgroundSvg } from '../src/Screens/Habits/Components/HabitSectionBackgroundSvg';
import { HabitNotesDoodleSvg } from '../src/Screens/Habits/Components/HabitNotesDoodleSvg';
import { AddHabitModal } from '../src/Components/AddHabitModal';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  INITIAL_HABITS,
  HabitItem,
  TaskReminderProvider,
  useTaskReminder,
} from '../src/Context/TaskReminderContext';
import {
  computeHabitStreak,
  deriveHabitState,
  getHabitConsistencyRate,
  getHabitLast7DaysStatus,
  hydrateStoredHabit,
  markHabitCheckedIn,
  toggleHabitCheckIn,
} from '../src/Utils/habitUtils';
import { VoiceCommandService } from '../src/Services/Voice/VoiceCommandService';

describe('Habits Redesign Suite', () => {
  describe('Component Definitions', () => {
    it('cleanly exports all Habit components and screens', () => {
      expect(HabitsScreen).toBeDefined();
      expect(HabitDetailsScreen).toBeDefined();
      expect(HabitConsistencyBento).toBeDefined();
      expect(HabitCategoryFilters).toBeDefined();
      expect(HabitItemCard).toBeDefined();
      expect(HabitSectionBackgroundSvg).toBeDefined();
      expect(HabitNotesDoodleSvg).toBeDefined();
      expect(AddHabitModal).toBeDefined();
    });
  });

  describe('Habits Calculations & Logic', () => {
    it('correctly calculates longest streak from initial habits', () => {
      const longest = Math.max(...INITIAL_HABITS.map(h => h.streak), 0);
      expect(longest).toBe(21); // Cold Hydration & Cortisol Reset has streak 21
    });

    it('correctly calculates completed percentage and count', () => {
      const completed = INITIAL_HABITS.filter(h => h.completed).length;
      const total = INITIAL_HABITS.length;
      const percent = Math.round((completed / total) * 100);
      expect(completed).toBe(2);
      expect(total).toBe(5);
      expect(percent).toBe(40);
    });

    it('correctly filters habits by category', () => {
      const morningHabits = INITIAL_HABITS.filter(
        h => h.category === 'morning',
      );
      const mindfulHabits = INITIAL_HABITS.filter(
        h => h.category === 'mindful',
      );
      const eveningHabits = INITIAL_HABITS.filter(
        h => h.category === 'evening',
      );

      expect(morningHabits.length).toBe(2);
      expect(mindfulHabits.length).toBe(2);
      expect(eveningHabits.length).toBe(1);
    });

    it('simulates toggling a habit from uncompleted to completed and updates streak', () => {
      const habit: HabitItem = {
        id: 'test-1',
        title: 'Morning Yoga',
        category: 'morning',
        streak: 5,
        frequency: 'Daily',
        completed: false,
        timeOfDay: '06:30 AM',
        accentColor: '#4A7C59',
      };

      const toggled: HabitItem = {
        ...habit,
        completed: !habit.completed,
        streak: !habit.completed
          ? habit.streak + 1
          : Math.max(habit.streak - 1, 0),
      };

      expect(toggled.completed).toBe(true);
      expect(toggled.streak).toBe(6);
    });

    it('simulates updating habit attributes with updateHabit payload', () => {
      const habit: HabitItem = {
        id: 'test-1',
        title: 'Morning Yoga',
        category: 'morning',
        streak: 5,
        frequency: 'Daily',
        completed: false,
        timeOfDay: '06:30 AM',
        accentColor: '#4A7C59',
      };

      const updates = {
        title: 'Morning Yoga & Breathwork',
        timeOfDay: '07:00 AM',
        frequency: 'Mon, Wed, Fri',
      };

      const updated = { ...habit, ...updates };

      expect(updated.title).toBe('Morning Yoga & Breathwork');
      expect(updated.timeOfDay).toBe('07:00 AM');
      expect(updated.frequency).toBe('Mon, Wed, Fri');
      expect(updated.streak).toBe(5);
      expect(updated.id).toBe('test-1');
    });
  });

  describe('Habit Details & Swipe Flows', () => {
    it('verifies habit details resolution by ID', () => {
      const targetId = 'h-1';
      const targetHabit = INITIAL_HABITS.find(h => h.id === targetId);

      expect(targetHabit).toBeDefined();
      expect(targetHabit?.title).toBe('Morning Sunlight & 500ml Water');
      expect(targetHabit?.category).toBe('morning');
      expect(targetHabit?.streak).toBe(18);
      expect(targetHabit?.timeOfDay).toBe('07:30 AM');
    });

    it('validates 7-day consistency metric formula for habit details screen', () => {
      const habit = INITIAL_HABITS[0]; // streak 18, completed: true
      const streak = habit.streak;
      const isCompleted = habit.completed;
      const consistencyRate = Math.min(
        100,
        Math.round(((streak + (isCompleted ? 1 : 0)) / (streak + 1 || 1)) * 100),
      );

      expect(consistencyRate).toBe(100);
    });

    it('verifies categories have tailored themes and motivations', () => {
      const categories = ['morning', 'mindful', 'evening'] as const;
      categories.forEach(cat => {
        const matches = INITIAL_HABITS.filter(h => h.category === cat);
        expect(matches.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Offline Check-ins, Streaks & History Regression', () => {
    beforeEach(async () => {
      jest.clearAllMocks();
      await AsyncStorage.clear();
    });

    it('new habit starts at streak 0, first check-in sets 1, and undo removes only today', () => {
      const todayISO = '2026-12-11';
      const yesterdayISO = '2026-12-10';
      const base: HabitItem = {
        id: 'h-new',
        title: 'Read 10 pages',
        category: 'evening',
        streak: 0,
        frequency: 'Daily',
        completed: false,
        completedDates: [],
        timeOfDay: '09:00 PM',
        accentColor: '#5B6BE1',
      };

      const afterFirst = toggleHabitCheckIn(base, todayISO);
      expect(afterFirst.completed).toBe(true);
      expect(afterFirst.streak).toBe(1);
      expect(afterFirst.completedDates).toEqual([todayISO]);

      const afterUndo = toggleHabitCheckIn(afterFirst, todayISO);
      expect(afterUndo.completed).toBe(false);
      expect(afterUndo.streak).toBe(0);
      expect(afterUndo.completedDates).toEqual([]);

      // When yesterday was also checked in, undoing today preserves yesterday's streak
      const withYesterday: HabitItem = {
        ...base,
        completedDates: [yesterdayISO, todayISO],
      };
      const undoTodayOnly = toggleHabitCheckIn(withYesterday, todayISO);
      expect(undoTodayOnly.completed).toBe(false);
      expect(undoTodayOnly.streak).toBe(1);
      expect(undoTodayOnly.completedDates).toEqual([yesterdayISO]);
    });

    it('idempotent Sia LOG_HABIT does not undo an existing check-in or add duplicate dates', () => {
      const todayISO = '2026-12-11';
      let habit: HabitItem = {
        id: 'h-sia',
        title: 'Meditation',
        category: 'mindful',
        streak: 0,
        frequency: 'Daily',
        completed: false,
        completedDates: [],
        timeOfDay: '08:00 AM',
        accentColor: '#8B5CF6',
      };

      habit = markHabitCheckedIn(habit, todayISO);
      expect(habit.completed).toBe(true);
      expect(habit.streak).toBe(1);
      expect(habit.completedDates).toEqual([todayISO]);

      const repeatMark = markHabitCheckedIn(habit, todayISO);
      expect(repeatMark.completed).toBe(true);
      expect(repeatMark.streak).toBe(1);
      expect(repeatMark.completedDates).toEqual([todayISO]);

      const completeHabit = jest.fn(() => repeatMark);
      const toggleHabit = jest.fn();
      const res = VoiceCommandService.execute(
        {
          intent: 'LOG_HABIT',
          originalTranscript: 'log meditation',
          parameters: { query: 'meditation' },
          displayTitle: 'Log Meditation',
        },
        {
          tasks: [],
          addTask: jest.fn(),
          toggleTask: jest.fn(),
          reminders: [],
          addReminder: jest.fn(),
          toggleReminder: jest.fn(),
          habits: [habit],
          addHabit: jest.fn(),
          toggleHabit,
          completeHabit,
        },
      );
      expect(res.success).toBe(true);
      expect(toggleHabit).not.toHaveBeenCalled();
      expect(completeHabit).not.toHaveBeenCalled();
    });

    it('handles midnight rollover and breaks streak after a missed scheduled day', () => {
      const dec10 = '2026-12-10'; // Thursday
      const dec11 = '2026-12-11'; // Friday
      const dec12 = '2026-12-12'; // Saturday
      const dec14 = '2026-12-14'; // Monday

      const checkedDec10: HabitItem = {
        id: 'h-mid',
        title: 'Daily Walk',
        category: 'morning',
        streak: 1,
        frequency: 'Daily',
        completed: true,
        completedDates: [dec10],
        timeOfDay: '07:00 AM',
        accentColor: '#4A7C59',
      };

      // Midnight to Dec 11: completed resets to false, streak stays 1 while Dec 11 is available
      const onDec11 = deriveHabitState(checkedDec10, dec11);
      expect(onDec11.completed).toBe(false);
      expect(onDec11.streak).toBe(1);

      // Midnight to Dec 12 after missing Dec 11: streak breaks to 0
      const onDec12 = deriveHabitState(onDec11, dec12);
      expect(onDec12.completed).toBe(false);
      expect(onDec12.streak).toBe(0);

      // Weekdays schedule preserves Friday streak over Sat/Sun on Monday morning
      expect(
        computeHabitStreak([dec11], 'Weekdays', dec14),
      ).toBe(1);
      // Missing Friday breaks Monday streak even for Weekdays
      expect(
        computeHabitStreak([dec10], 'Weekdays', dec14),
      ).toBe(0);
    });

    it('loads legacy saved habits safely without fabricating dates and preserves history on edit', async () => {
      const legacyHabit = {
        id: 'legacy-1',
        title: 'Legacy Stretch',
        category: 'morning' as const,
        streak: 18,
        frequency: 'Daily',
        completed: true,
        timeOfDay: '07:30 AM',
        accentColor: '#4A7C59',
      };
      const hydratedLegacy = hydrateStoredHabit<HabitItem>(
        legacyHabit,
        '2026-12-11',
      );
      expect(hydratedLegacy.id).toBe('legacy-1');
      expect(hydratedLegacy.completedDates).toEqual([]);
      expect(hydratedLegacy.completed).toBe(false);
      expect(hydratedLegacy.streak).toBe(0);

      await AsyncStorage.setItem(
        '@regius_habits_v1',
        JSON.stringify([legacyHabit]),
      );

      let ctxRef: ReturnType<typeof useTaskReminder> | null = null;
      const Probe = () => {
        ctxRef = useTaskReminder();
        return null;
      };

      let renderer: TestRenderer.ReactTestRenderer;
      await act(async () => {
        renderer = TestRenderer.create(
          React.createElement(
            TaskReminderProvider,
            null,
            React.createElement(Probe),
          ),
        );
        await new Promise<void>(resolve => setTimeout(() => resolve(), 30));
      });

      expect(ctxRef!.habits[0].completed).toBe(false);
      expect(ctxRef!.habits[0].streak).toBe(0);

      await act(async () => {
        ctxRef!.completeHabit('legacy-1');
      });
      expect(ctxRef!.habits[0].completed).toBe(true);
      expect(ctxRef!.habits[0].streak).toBe(1);
      const savedDates = ctxRef!.habits[0].completedDates;

      await act(async () => {
        ctxRef!.updateHabit('legacy-1', {
          title: 'Legacy Stretch Updated',
          notes: 'Focus on shoulders',
          timeOfDay: '08:15 AM',
        });
      });

      expect(ctxRef!.habits[0].title).toBe('Legacy Stretch Updated');
      expect(ctxRef!.habits[0].notes).toBe('Focus on shoulders');
      expect(ctxRef!.habits[0].timeOfDay).toBe('08:15 AM');
      expect(ctxRef!.habits[0].completedDates).toEqual(savedDates);
      expect(ctxRef!.habits[0].streak).toBe(1);

      await act(async () => {
        renderer!.unmount();
      });
    });

    it('derives 7-day chart and consistency rate from actual check-ins', () => {
      const todayISO = '2026-12-11';
      const habit: HabitItem = {
        id: 'h-7d',
        title: 'Journal',
        category: 'evening',
        streak: 0,
        frequency: 'Daily',
        completed: false,
        completedDates: ['2026-12-05', '2026-12-08', '2026-12-11'],
        timeOfDay: '09:00 PM',
        accentColor: '#5B6BE1',
      };

      const days = getHabitLast7DaysStatus(habit, todayISO);
      expect(days).toHaveLength(7);
      expect(days.filter(d => d.completed).map(d => d.dateISO)).toEqual([
        '2026-12-05',
        '2026-12-08',
        '2026-12-11',
      ]);
      expect(days[6].isToday).toBe(true);
      expect(getHabitConsistencyRate(habit, todayISO)).toBe(43);
    });
  });
});
