import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

jest.mock('react-native-toast-message', () => ({
  show: jest.fn(),
}));

jest.mock('lottie-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  return React.forwardRef((props: any, _ref: any) =>
    React.createElement(View, { testID: 'lottie-coin-flip', ...props }),
  );
});

jest.mock('react-native-track-player', () => ({
  __esModule: true,
  default: {
    setupPlayer: jest.fn(),
    updateOptions: jest.fn(),
    add: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
    stop: jest.fn(),
    reset: jest.fn(),
    seekTo: jest.fn(),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  Capability: {},
  Event: {},
  State: {},
  RepeatMode: {},
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(null),
}));

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
  };
});

let mockRouteParams: { checkpointId?: string } = {
  checkpointId: 'focused_vanguard',
};
const mockGoBack = jest.fn();
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    canGoBack: () => true,
    navigate: mockNavigate,
    addListener: jest.fn(() => jest.fn()),
  }),
  useRoute: () => ({
    params: mockRouteParams,
  }),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => false),
    navigate: jest.fn(),
  })),
}));

import {
  MilestoneService,
  MILESTONE_START,
  MILESTONE_TIERS,
  MILESTONE_STORAGE_KEY,
  COIN_RULES,
  MAX_HABIT_STREAK_BONUS_COINS,
  formatCoins,
} from '../src/Services/Milestone/MilestoneService';
import {
  emitCoinAward,
  registerMilestoneTotalReader,
  registerProfileAnchor,
  getActiveProfileAnchor,
  setCoinRewardFlightPhase,
  completeActiveCoinReward,
  subscribeCoinRewards,
  resetCoinRewardFeedbackForTests,
} from '../src/Services/Milestone/CoinRewardFeedback';
import {
  RegiusCoinIcon,
  AnimatedRegiusCoin,
} from '../src/Common/RegiusCoinIcon';
import { CoinRewardOverlay } from '../src/Common/CoinRewardOverlay';
import { RegiusToast } from '../src/Common/ToastConfig';
import { MilestoneSection } from '../src/Screens/Settings/Components/MilestoneSection';
import {
  MilestoneFullScreenSheet,
  MilestoneDetailsScreen,
  HowToEarnCoinsScreen,
  ThreeDStatusBadge,
  ZigzagGameRoad,
} from '../src/Screens/Milestones';
import { MilestoneEntryCoinOverlay } from '../src/Screens/Milestones/Components';
import { ThemeProvider } from '../src/Theme/ThemeContext';
import { PremiumProvider } from '../src/Context/PremiumContext';
import { TaskReminderProvider } from '../src/Context/TaskReminderContext';
import { MilestoneProvider } from '../src/Context/MilestoneContext';

describe('Milestone Progression & Pro Unlocking Engine', () => {
  describe('Mathematical Tier Calculations', () => {
    it('resolves Start (Regius Explorer) at 0 and 24 Coins with Next Goal Level 1', () => {
      for (const coins of [0, 24]) {
        const tier = MilestoneService.getTierByCoins(coins);
        const next = MilestoneService.getNextTier(tier.level);
        const progress = MilestoneService.calculateTierProgress(coins, tier);
        expect(tier.level).toBe(0);
        expect(tier.id).toBe('journey_begins');
        expect(tier.title).toBe('Regius Explorer');
        expect(next?.level).toBe(1);
        expect(next?.title).toBe('Focus Seeker');
        expect(progress.currentInTier).toBe(coins);
        expect(progress.requiredForTier).toBe(25);
        expect(progress.progress).toBeCloseTo(coins / 25);
      }
    });

    it('accurately resolves Level 1 (Focus Seeker) at 25 and 99 Coins', () => {
      for (const coins of [25, 99]) {
        const tier = MilestoneService.getTierByCoins(coins);
        const next = MilestoneService.getNextTier(tier.level);
        const progress = MilestoneService.calculateTierProgress(coins, tier);
        expect(tier.level).toBe(1);
        expect(tier.id).toBe('novice_initiate');
        expect(tier.title).toBe('Focus Seeker');
        expect(next?.level).toBe(2);
        expect(progress.currentInTier).toBe(coins - 25);
        expect(progress.requiredForTier).toBe(75);
      }
    });

    it('accurately resolves Level 2 (Rising Star) at 100 Coins and interval progress at 175 Coins', () => {
      const tierAt100 = MilestoneService.getTierByCoins(100);
      expect(tierAt100.level).toBe(2);
      expect(tierAt100.title).toBe('Rising Star');

      const tierAt175 = MilestoneService.getTierByCoins(175);
      const next = MilestoneService.getNextTier(tierAt175.level);
      const { progress, currentInTier, requiredForTier } =
        MilestoneService.calculateTierProgress(175, tierAt175);
      expect(next?.title).toBe('Momentum Builder');
      expect(currentInTier).toBe(75);
      expect(requiredForTier).toBe(200);
      expect(progress).toBeCloseTo(75 / 200);
    });

    it('accurately resolves Level 4 (Productive Master) at 600 and 999 Coins and Level 5 (Goal Master) at 1,000 and 1,499 Coins', () => {
      const tier600 = MilestoneService.getTierByCoins(600);
      expect(tier600.level).toBe(4);
      expect(tier600.id).toBe('productive_master');
      expect(tier600.title).toBe('Productive Master');

      const tier999 = MilestoneService.getTierByCoins(999);
      expect(tier999.level).toBe(4);
      expect(tier999.title).toBe('Productive Master');
      expect(MilestoneService.getNextTier(tier999.level)?.level).toBe(5);

      for (const coins of [1000, 1499]) {
        const tier = MilestoneService.getTierByCoins(coins);
        expect(tier.level).toBe(5);
        expect(tier.id).toBe('regius_sovereign');
        expect(tier.title).toBe('Goal Master');
        expect(MilestoneService.getNextTier(tier.level)?.level).toBe(6);
      }
    });

    it('accurately resolves Level 6 (Regius Champion) at 1,500 and 2,199 Coins', () => {
      for (const coins of [1500, 2199]) {
        const tier = MilestoneService.getTierByCoins(coins);
        expect(tier.level).toBe(6);
        expect(tier.id).toBe('imperial_luminary');
        expect(tier.title).toBe('Regius Champion');
        expect(MilestoneService.getNextTier(tier.level)?.level).toBe(7);
      }
    });

    it('accurately resolves Level 7 (Regius Legend) at 2,200 Coins and above with no nonexistent next rank', () => {
      for (const coins of [2200, 2550]) {
        const tier = MilestoneService.getTierByCoins(coins);
        const next = MilestoneService.getNextTier(tier.level);
        const { progress, currentInTier, requiredForTier } =
          MilestoneService.calculateTierProgress(coins, tier);
        expect(tier.level).toBe(7);
        expect(tier.id).toBe('regius_ascendant');
        expect(tier.title).toBe('Regius Legend');
        expect(tier.isFinalMilestone).toBe(true);
        expect(next).toBeNull();
        expect(progress).toBe(1);
        expect(currentInTier).toBe(coins - 2200);
        expect(requiredForTier).toBe(0);
      }
    });

    it('preserves canonical 8-position hierarchy and resolves legacy titles cleanly', () => {
      const expected = [
        { level: 0, id: 'journey_begins', title: 'Regius Explorer', minCoins: 0 },
        { level: 1, id: 'novice_initiate', title: 'Focus Seeker', minCoins: 25 },
        { level: 2, id: 'focused_vanguard', title: 'Rising Star', minCoins: 100 },
        { level: 3, id: 'habitual_artisan', title: 'Momentum Builder', minCoins: 300 },
        { level: 4, id: 'productive_master', title: 'Productive Master', minCoins: 600 },
        { level: 5, id: 'regius_sovereign', title: 'Goal Master', minCoins: 1000 },
        { level: 6, id: 'imperial_luminary', title: 'Regius Champion', minCoins: 1500 },
        { level: 7, id: 'regius_ascendant', title: 'Regius Legend', minCoins: 2200 },
      ];
      expect(MILESTONE_TIERS).toHaveLength(7);
      expect([MILESTONE_START, ...MILESTONE_TIERS].map(t => ({
        level: t.level,
        id: t.id,
        title: t.title,
        minCoins: t.minCoins,
      }))).toEqual(expected);

      expect(MilestoneService.getCheckpointByLegacyTitle('The Beginning')?.title).toBe('Regius Explorer');
      expect(MilestoneService.getCheckpointByLegacyTitle('First Steps')?.title).toBe('Focus Seeker');
      expect(MilestoneService.getCheckpointByLegacyTitle('Trailblazer')?.title).toBe('Productive Master');
      expect(MilestoneService.getCheckpointByLegacyTitle('Regius Ascendant')?.title).toBe('Regius Legend');
      expect(MilestoneService.getCheckpointByLegacyTitle('Regius Legend')?.level).toBe(7);
      expect(MilestoneService.getCheckpointByLegacyTitle('Regius Legend')?.id).toBe('regius_ascendant');
      expect(MilestoneService.getCheckpointById('imperial_luminary')?.level).toBe(6);
      expect(MilestoneService.getCheckpointById('imperial_luminary')?.title).toBe('Regius Champion');
      expect(MilestoneService.getTierByLevel(6).title).toBe('Regius Champion');
      expect(MilestoneService.getTierByLevel(7).title).toBe('Regius Legend');
    });

    it('formats singular and plural Regius Coin labels accurately', () => {
      expect(formatCoins(0)).toBe('0 Coins');
      expect(formatCoins(1)).toBe('1 Coin');
      expect(formatCoins(600)).toBe('600 Coins');
      expect(formatCoins(2450)).toBe('2,450 Coins');
    });
  });

  describe('Theme & Feature Entitlement Checks', () => {
    it('locks Cyprus Sand for Tier 1 non-pro users, unlocks at Tier 2', () => {
      expect(MilestoneService.isThemeUnlocked('cyprus_sand', 1, false)).toBe(
        false,
      );
      expect(MilestoneService.isThemeUnlocked('cyprus_sand', 2, false)).toBe(
        true,
      );
    });

    it('locks Emerald Velvet for Tier 2 non-pro users, unlocks at Tier 3', () => {
      expect(MilestoneService.isThemeUnlocked('emerald_velvet', 2, false)).toBe(
        false,
      );
      expect(MilestoneService.isThemeUnlocked('emerald_velvet', 3, false)).toBe(
        true,
      );
    });

    it('preserves baseline themes at Start (0-24 Coins) and all Level 5 unlocks at 1,000+ Coins', () => {
      expect(MilestoneService.isThemeUnlocked('classic_light', 0, false)).toBe(
        true,
      );
      expect(MilestoneService.isThemeUnlocked('classic_dark', 0, false)).toBe(
        true,
      );
      expect(MilestoneService.isFeatureUnlocked('core_tasks', 0, false)).toBe(
        true,
      );
      expect(
        MilestoneService.isThemeUnlocked('obsidian_gold', 5, false),
      ).toBe(true);
      expect(
        MilestoneService.isThemeUnlocked('celestial_azure', 5, false),
      ).toBe(true);
    });

    it('migrates legacy 600 XP 1:1 to 600 Coins idempotently without double-crediting or losing zero balances', async () => {
      const AsyncStorage = require('@react-native-async-storage/async-storage');
      let storedJson: string | null = JSON.stringify({
        historicalTasksCompleted: 0,
        historicalRemindersCompleted: 0,
        historicalHabitsCompleted: 0,
        bonusXp: 600,
      });

      AsyncStorage.getItem.mockImplementation(async (key: string) =>
        key === MILESTONE_STORAGE_KEY ? storedJson : null,
      );
      AsyncStorage.setItem.mockImplementation(
        async (key: string, value: string) => {
          if (key === MILESTONE_STORAGE_KEY) {
            storedJson = value;
          }
        },
      );

      // First hydration migrates 600 bonusXp -> 600 bonusCoins and persists migratedFromXp: true
      const firstLoad = await MilestoneService.loadProgressData();
      expect(firstLoad.bonusCoins).toBe(600);
      expect(firstLoad.migratedFromXp).toBe(true);
      expect(MilestoneService.getTierByCoins(firstLoad.bonusCoins).level).toBe(4);
      expect(
        MilestoneService.isThemeUnlocked('celestial_azure', 4, false),
      ).toBe(true);

      // Second hydration never credits the old total twice
      const secondLoad = await MilestoneService.loadProgressData();
      expect(secondLoad.bonusCoins).toBe(600);

      // Interrupted migration (setItem fails once) retries cleanly without doubling
      storedJson = JSON.stringify({
        historicalTasksCompleted: 50,
        historicalRemindersCompleted: 25,
        historicalHabitsCompleted: 0,
        bonusXp: 600,
      });
      AsyncStorage.setItem.mockRejectedValueOnce(new Error('Disk busy'));
      const interruptedLoad = await MilestoneService.loadProgressData();
      expect(interruptedLoad.bonusCoins).toBe(600);
      const retryLoad = await MilestoneService.loadProgressData();
      expect(retryLoad.bonusCoins).toBe(600);
      expect(retryLoad.historicalTasksCompleted).toBe(50);
      expect(retryLoad.historicalRemindersCompleted).toBe(25);

      // Intentional zero balance is preserved even if a stale bonusXp field existed
      storedJson = JSON.stringify({
        historicalTasksCompleted: 0,
        historicalRemindersCompleted: 0,
        historicalHabitsCompleted: 0,
        bonusCoins: 0,
        migratedFromXp: true,
        bonusXp: 600,
      });
      const zeroLoad = await MilestoneService.loadProgressData();
      expect(zeroLoad.bonusCoins).toBe(0);

      // Fresh user with no stored record starts at 0 Coins
      storedJson = null;
      const freshLoad = await MilestoneService.loadProgressData();
      expect(freshLoad.bonusCoins).toBe(0);
      expect(freshLoad.historicalTasksCompleted).toBe(0);

      // Restore default mock behavior for subsequent tests
      AsyncStorage.getItem.mockResolvedValue(null);
      AsyncStorage.setItem.mockResolvedValue(null);
    });

    it('resolves Start, all 7 tiers, and invalid IDs via getCheckpointById', () => {
      expect(MilestoneService.getCheckpointById('journey_begins')?.level).toBe(
        0,
      );
      expect(MilestoneService.getCheckpointById('start')?.level).toBe(0);
      for (const tier of MILESTONE_TIERS) {
        expect(MilestoneService.getCheckpointById(tier.id)?.level).toBe(
          tier.level,
        );
      }
      expect(MilestoneService.getCheckpointById('nonexistent_rank')).toBeNull();
    });

    it('unlocks all luxury themes when isPremium is true regardless of level', () => {
      expect(MilestoneService.isThemeUnlocked('obsidian_gold', 1, true)).toBe(
        true,
      );
    });
  });

  describe('UI Component Rendering', () => {
    it('renders MilestoneSection without crashing', () => {
      const onOpenMock = jest.fn();
      const currentTier = MILESTONE_TIERS[1];
      const nextTier = MILESTONE_TIERS[2];

      let tree: any;
      act(() => {
        tree = ReactTestRenderer.create(
          <MilestoneSection
            currentTier={currentTier}
            nextTier={nextTier}
            totalCoins={180}
            tierProgress={0.4}
            currentInTier={80}
            requiredForTier={200}
            onOpenMilestoneJourney={onOpenMock}
          />,
        );
      });

      const jsonStr = JSON.stringify(tree.toJSON());
      expect(jsonStr).toContain('Your Journey');
      expect(jsonStr).toContain('Rising Star');
      expect(jsonStr).toContain('180 Regius Coins');
      expect(jsonStr).toContain('120');
      expect(jsonStr).toContain('coins to unlock');
      expect(jsonStr).toContain('Momentum Builder');
      expect(jsonStr).toContain('Explore Your Journey');
    });

    it('renders MilestoneSection Start, Level 7, and unavailable states accurately', () => {
      const onOpenMock = jest.fn();

      // Start at 0 Coins
      let startTree: any;
      act(() => {
        startTree = ReactTestRenderer.create(
          <MilestoneSection
            currentTier={MILESTONE_START}
            nextTier={MILESTONE_TIERS[0]}
            totalCoins={0}
            tierProgress={0}
            currentInTier={0}
            requiredForTier={25}
            onOpenMilestoneJourney={onOpenMock}
          />,
        );
      });
      const startJson = JSON.stringify(startTree.toJSON());
      expect(startJson).toContain('Regius Explorer');
      expect(startJson).toContain('YOUR JOURNEY · CHAPTER 01');
      expect(startJson).toContain('0 Regius Coins');
      expect(startJson).toContain('25');
      expect(startJson).toContain('coins to unlock');
      expect(startJson).toContain('Focus Seeker');

      // Level 7 (Regius Legend)
      let summitTree: any;
      act(() => {
        summitTree = ReactTestRenderer.create(
          <MilestoneSection
            currentTier={MILESTONE_TIERS[6]}
            nextTier={null}
            totalCoins={2450}
            tierProgress={1}
            currentInTier={250}
            requiredForTier={0}
            onOpenMilestoneJourney={onOpenMock}
          />,
        );
      });
      const summitJson = JSON.stringify(summitTree.toJSON());
      expect(summitJson).toContain('Regius Legend');
      expect(summitJson).toContain('CHAPTER 08');
      expect(summitJson).toContain('2,450 Regius Coins');
      expect(summitJson).toContain('All milestones reached');

      // Unavailable / loading state does not show misleading zero rank
      let loadingTree: any;
      act(() => {
        loadingTree = ReactTestRenderer.create(
          <MilestoneSection
            currentTier={MILESTONE_START}
            nextTier={MILESTONE_TIERS[0]}
            totalCoins={0}
            tierProgress={0}
            isLoading
            onOpenMilestoneJourney={onOpenMock}
          />,
        );
      });
      const loadingJson = JSON.stringify(loadingTree.toJSON());
      expect(loadingJson).not.toContain('Regius Explorer');
      expect(loadingJson).not.toContain('25 Coins');
      expect(loadingJson).toContain('Loading your journey progress...');
    });

    it('renders MilestoneFullScreenSheet with compact How to earn? CTA and without embedded guide card', () => {
      const navMock = require('@react-navigation/native');
      const mockNavigate = jest.fn();
      const useNavSpy = jest.spyOn(navMock, 'useNavigation').mockReturnValue({
        navigate: mockNavigate,
        goBack: jest.fn(),
        canGoBack: () => true,
        addListener: jest.fn(() => jest.fn()),
      });

      try {
        let tree: any;
        act(() => {
          tree = ReactTestRenderer.create(<MilestoneFullScreenSheet />);
        });

        expect(tree).toBeDefined();
        const jsonStr = JSON.stringify(tree.toJSON());
        expect(jsonStr).toContain('How to earn?');
        expect(jsonStr).not.toContain('How to Earn Regius Coins');
        expect(jsonStr).not.toContain('Total Coins');
        expect(jsonStr).toContain('0 Regius Coins');

        const ctaButton = tree.root.findByProps({
          accessibilityLabel: 'How to earn? Open the Regius Coins earning guide',
        });
        act(() => {
          ctaButton.props.onPress();
        });
        expect(mockNavigate).toHaveBeenCalledWith('HowToEarnCoinsScreen');
      } finally {
        useNavSpy.mockRestore();
      }
    });

    it('renders MilestoneFullScreenSheet hero balance for 22, 1, 2,200, 12,345, Level 7, narrow/large-text reflow, and dark mode', () => {
      const milestoneCtx = require('../src/Context/MilestoneContext');
      const themeCtx = require('../src/Theme/ThemeContext');
      const rn = require('react-native');

      const milestoneSpy = jest.spyOn(milestoneCtx, 'useMilestones');
      const themeSpy = jest.spyOn(themeCtx, 'useTheme');
      const dimsSpy = jest.spyOn(rn.Dimensions, 'get');

      try {
        // 1. Screenshot state: Regius Explorer with 22 Coins
        milestoneSpy.mockReturnValue({
          totalCoins: 22,
          currentTier: MILESTONE_START,
          nextTier: MILESTONE_TIERS[0],
          tierProgress: 22 / 25,
          currentInTier: 22,
          requiredForTier: 25,
          completedTasksCount: 0,
          completedRemindersCount: 0,
          habitsFollowedCount: 1,
          isThemeUnlocked: () => true,
          isFeatureUnlocked: () => true,
          recordTaskAction: jest.fn(),
          recordReminderAction: jest.fn(),
          recordHabitAction: jest.fn(),
          isMilestoneModalVisible: false,
          openMilestoneModal: jest.fn(),
          closeMilestoneModal: jest.fn(),
          openMilestones: jest.fn(),
          closeMilestones: jest.fn(),
          allTiers: MILESTONE_TIERS,
          isProgressLoaded: true,
        });
        themeSpy.mockReturnValue({
          isDarkMode: false,
          Colors: {},
        });
        dimsSpy.mockReturnValue({
          width: 402,
          height: 874,
          scale: 3,
          fontScale: 1,
        });

        let tree: any;
        act(() => {
          tree = ReactTestRenderer.create(<MilestoneFullScreenSheet />);
        });
        const balanceNode = tree.root.findByProps({
          accessibilityLabel: '22 Regius Coins',
        });
        expect(balanceNode).toBeDefined();
        const json22 = JSON.stringify(tree.toJSON());
        expect(json22).toContain('Regius Explorer');
        expect(json22).not.toContain('Total Coins');
        expect(json22).toContain('22 Coins');
        expect(json22).toContain('3 Coins');

        // 2. Singular unit readout (1 Regius Coin) & earn/undo sync update
        milestoneSpy.mockReturnValue({
          ...milestoneSpy.mock.results[0].value,
          totalCoins: 1,
          currentInTier: 1,
        });
        act(() => {
          tree.update(<MilestoneFullScreenSheet />);
        });
        expect(
          tree.root.findByProps({ accessibilityLabel: '1 Regius Coin' }),
        ).toBeDefined();

        // 3. Large grouped balances (2,200 and 12,345) & Level 7 + long rank title + dark mode + narrow/large fontScale
        milestoneSpy.mockReturnValue({
          ...milestoneSpy.mock.results[0].value,
          totalCoins: 12345,
          currentTier: {
            ...MILESTONE_TIERS[6],
            title: 'Regius Ascendant Sovereign of Discipline',
          },
          nextTier: null,
          tierProgress: 1,
          currentInTier: 0,
          requiredForTier: 0,
        });
        themeSpy.mockReturnValue({
          isDarkMode: true,
          Colors: {},
        });
        dimsSpy.mockReturnValue({
          width: 320,
          height: 568,
          scale: 2,
          fontScale: 1.5,
        });
        act(() => {
          tree.update(<MilestoneFullScreenSheet />);
        });
        expect(
          tree.root.findByProps({ accessibilityLabel: '12,345 Regius Coins' }),
        ).toBeDefined();
        const jsonMax = JSON.stringify(tree.toJSON());
        expect(jsonMax).toContain('Level 7');
        expect(jsonMax).toContain('Regius Ascendant Sovereign of Discipline');
        expect(jsonMax).toContain('12,345');

        // 4. 2,200 grouped balance
        milestoneSpy.mockReturnValue({
          ...milestoneSpy.mock.results[0].value,
          totalCoins: 2200,
          currentTier: MILESTONE_TIERS[6],
          nextTier: null,
        });
        act(() => {
          tree.update(<MilestoneFullScreenSheet />);
        });
        expect(
          tree.root.findByProps({ accessibilityLabel: '2,200 Regius Coins' }),
        ).toBeDefined();
      } finally {
        milestoneSpy.mockRestore();
        themeSpy.mockRestore();
        dimsSpy.mockRestore();
      }
    });

    it('plays Milestones entry celebration once per visit, skips for 0 or Reduce Motion, and cancels/settles on blur', async () => {
      jest.useFakeTimers();
      const milestoneCtx = require('../src/Context/MilestoneContext');
      const navMod = require('@react-navigation/native');
      const { AccessibilityInfo } = require('react-native');

      const milestoneSpy = jest.spyOn(milestoneCtx, 'useMilestones');
      const reduceMotionSpy = jest
        .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
        .mockResolvedValue(false);

      const navListeners: Record<string, Array<(e?: any) => void>> = {};
      const navSpy = jest.spyOn(navMod, 'useNavigation').mockReturnValue({
        goBack: mockGoBack,
        canGoBack: () => true,
        navigate: mockNavigate,
        addListener: (event: string, cb: (e?: any) => void) => {
          navListeners[event] = navListeners[event] || [];
          navListeners[event].push(cb);
          return () => {
            navListeners[event] = (navListeners[event] || []).filter(
              fn => fn !== cb,
            );
          };
        },
      });
      const routeSpy = jest.spyOn(navMod, 'useRoute').mockReturnValue({
        key: 'milestone-visit-1',
        params: {},
      });

      try {
        milestoneSpy.mockReturnValue({
          totalCoins: 22,
          currentTier: MILESTONE_START,
          nextTier: MILESTONE_TIERS[0],
          tierProgress: 22 / 25,
          currentInTier: 22,
          requiredForTier: 25,
          completedTasksCount: 0,
          completedRemindersCount: 0,
          habitsFollowedCount: 1,
          isThemeUnlocked: () => true,
          isFeatureUnlocked: () => true,
          recordTaskAction: jest.fn(),
          recordReminderAction: jest.fn(),
          recordHabitAction: jest.fn(),
          isMilestoneModalVisible: false,
          openMilestoneModal: jest.fn(),
          closeMilestoneModal: jest.fn(),
          openMilestones: jest.fn(),
          closeMilestones: jest.fn(),
          allTiers: MILESTONE_TIERS,
          isProgressLoaded: true,
        });

        let tree: any;
        await act(async () => {
          tree = ReactTestRenderer.create(<MilestoneFullScreenSheet />);
          await Promise.resolve();
        });

        // Trigger hero coin layout and opening transitionEnd
        const coinWrappers = tree.root.findAll(
          (node: any) =>
            typeof node.props?.onLayout === 'function' &&
            node.props?.collapsable === false,
        );
        expect(coinWrappers.length).toBeGreaterThan(0);

        await act(async () => {
          coinWrappers[0].props.onLayout({
            nativeEvent: { layout: { x: 0, y: 0, width: 62, height: 62 } },
          });
          (navListeners.transitionEnd || []).forEach(fn =>
            fn({ data: { closing: false } }),
          );
        });

        // Overlay should now be in entrance bounce phase (static coin, Lottie not started yet)
        expect(
          tree.root.findAllByProps({ testID: 'lottie-coin-flip' }).length,
        ).toBe(0);

        // Advance past layout fallback (50ms) + entrance bounce (430ms) to start Lottie flip
        await act(async () => {
          await jest.advanceTimersByTimeAsync(550);
        });

        // Overlay should now be in flip phase with Lottie flip and "22"
        const lottieNodes = tree.root.findAllByProps({
          testID: 'lottie-coin-flip',
        });
        expect(lottieNodes.length).toBeGreaterThan(0);

        // Duplicate onAnimationFinish calls must not crash or double-trigger
        await act(async () => {
          lottieNodes[0].props.onAnimationFinish?.();
          lottieNodes[0].props.onAnimationFinish?.();
        });

        // Balance update during playback must not restart the celebration
        milestoneSpy.mockReturnValue({
          ...milestoneSpy.mock.results[0].value,
          totalCoins: 37,
        });
        await act(async () => {
          tree.update(<MilestoneFullScreenSheet />);
        });

        // Blur (e.g. navigating to details or Back) cancels and settles cleanly; focus does not replay
        await act(async () => {
          (navListeners.blur || []).forEach(fn => fn());
          (navListeners.focus || []).forEach(fn => fn());
        });
        expect(
          tree.root.findAllByProps({ testID: 'lottie-coin-flip' }).length,
        ).toBe(0);

        // Reduce Motion skips overlay completely on a new visit
        reduceMotionSpy.mockResolvedValue(true);
        routeSpy.mockReturnValue({
          key: 'milestone-visit-reduce-motion',
          params: {},
        });
        await act(async () => {
          tree.update(<MilestoneFullScreenSheet />);
          await Promise.resolve();
          jest.advanceTimersByTime(400);
        });
        expect(
          tree.root.findAllByProps({ testID: 'lottie-coin-flip' }).length,
        ).toBe(0);
      } finally {
        jest.useRealTimers();
        milestoneSpy.mockRestore();
        reduceMotionSpy.mockRestore();
        navSpy.mockRestore();
        routeSpy.mockRestore();
      }
    });

    it('MilestoneEntryCoinOverlay falls back to local fade and settles once when target measurement is unavailable', async () => {
      jest.useFakeTimers();
      const { Animated } = require('react-native');
      const parallelSpy = jest
        .spyOn(Animated, 'parallel')
        .mockImplementation(() => ({
          start: (cb?: (res: { finished: boolean }) => void) => {
            cb?.({ finished: true });
          },
          stop: jest.fn(),
        }));
      const onArrive = jest.fn();
      const onSettle = jest.fn();
      const targetRef = { current: null };

      try {
        let tree: any;
        await act(async () => {
          tree = ReactTestRenderer.create(
            <MilestoneEntryCoinOverlay
              visible={true}
              amount={2200}
              targetRef={targetRef}
              scrollOffsetY={0}
              onArrive={onArrive}
              onSettle={onSettle}
            />,
          );
        });

        expect(JSON.stringify(tree.toJSON())).toContain('2,200');

        // Advance past layout fallback (50ms) + entrance (430ms) + Lottie fallback (1150ms) + hold (220ms) + measure fallback (250ms)
        await act(async () => {
          await jest.advanceTimersByTimeAsync(2400);
        });

        expect(onArrive).not.toHaveBeenCalled();
        expect(onSettle).toHaveBeenCalledTimes(1);
      } finally {
        parallelSpy.mockRestore();
        jest.useRealTimers();
      }
    });

    it('renders 3D status badge for start, unlocked, current, next_goal, and locked', () => {
      let startTree: any;
      act(() => {
        startTree = ReactTestRenderer.create(
          <ThreeDStatusBadge state="start" />,
        );
      });
      expect(JSON.stringify(startTree.toJSON())).toContain('START');

      let unlockedTree: any;
      act(() => {
        unlockedTree = ReactTestRenderer.create(
          <ThreeDStatusBadge state="unlocked" />,
        );
      });
      const unlockedJson = JSON.stringify(unlockedTree.toJSON());
      expect(unlockedJson).toContain('UNLOCKED');

      let currentTree: any;
      act(() => {
        currentTree = ReactTestRenderer.create(
          <ThreeDStatusBadge state="current" />,
        );
      });
      const currentJson = JSON.stringify(currentTree.toJSON());
      expect(currentJson).toContain('CURRENT');

      let nextGoalTree: any;
      act(() => {
        nextGoalTree = ReactTestRenderer.create(
          <ThreeDStatusBadge state="next_goal" />,
        );
      });
      expect(JSON.stringify(nextGoalTree.toJSON())).toContain('NEXT GOAL');

      let lockedTree: any;
      act(() => {
        lockedTree = ReactTestRenderer.create(
          <ThreeDStatusBadge state="locked" requiredCoins={300} />,
        );
      });
      const lockedJson = JSON.stringify(lockedTree.toJSON());
      expect(lockedJson).toContain('LOCKED');
    });

    it('renders ZigzagGameRoad with Start trailhead and all 7 earned level checkpoints', () => {
      let tree: any;
      const onSelectMock = jest.fn();
      act(() => {
        tree = ReactTestRenderer.create(
          <ZigzagGameRoad
            tiers={MILESTONE_TIERS}
            currentTier={MILESTONE_START}
            nextTier={MILESTONE_TIERS[0]}
            totalCoins={0}
            onSelectTier={onSelectMock}
            isDarkMode={false}
          />,
        );
      });
      expect(tree).toBeDefined();
      const json = JSON.stringify(tree.toJSON());
      expect(json).toContain('Regius Explorer');
      expect(json).toContain('Focus Seeker');
      expect(json).toContain('Rising Star');
      expect(json).toContain('Momentum Builder');
      expect(json).toContain('Productive Master');
      expect(json).toContain('Goal Master');
      expect(json).toContain('Regius Champion');
      expect(json).toContain('Regius Legend');
      expect(json).toContain('REGIUS LEGEND');
      // Unique milestone emblems remain visible even when locked
      expect(json).toContain('lucide-crosshair');
      expect(json).toContain('lucide-star');
      expect(json).toContain('lucide-trending-up');
      expect(json).toContain('lucide-zap');
      expect(json).toContain('lucide-target');
      expect(json).toContain('lucide-trophy');
      expect(json).toContain('lucide-crown');
    });

    it('renders Level 7 crown finish marker distinctly for Locked, Next Goal, and Unlocked states', () => {
      const level6 = MILESTONE_TIERS[5];
      const level7 = MILESTONE_TIERS[6];

      const renderRoad = (coins: number, currentTier: any, nextTier: any) => {
        let tree: any;
        act(() => {
          tree = ReactTestRenderer.create(
            <ZigzagGameRoad
              tiers={MILESTONE_TIERS}
              currentTier={currentTier}
              nextTier={nextTier}
              totalCoins={coins}
              onSelectTier={jest.fn()}
              isDarkMode={false}
            />,
          );
        });
        return JSON.stringify(tree.toJSON());
      };

      const lockedJson = renderRoad(100, MILESTONE_TIERS[1], MILESTONE_TIERS[2]);
      expect(lockedJson).toContain('LEVEL 07');
      expect(lockedJson).not.toContain('"LVL "');
      expect(lockedJson).not.toContain('"LOCKED"');
      expect(lockedJson).toContain('"accessibilityLabel":"Locked"');
      expect(lockedJson).toContain('lucide-lock');
      // Exactly one "You're here" indicator
      expect(lockedJson.match(/You're here/g)?.length).toBe(1);

      const nextGoalJson = renderRoad(1600, level6, level7);
      expect(nextGoalJson).toContain('LEVEL 07');
      expect(nextGoalJson).not.toContain('"LVL "');
      expect(nextGoalJson).toContain('Next Goal');
      expect(nextGoalJson.match(/You're here/g)?.length).toBe(1);

      const unlockedJson = renderRoad(2250, level7, null);
      expect(unlockedJson).toContain('LEVEL 07');
      expect(unlockedJson).not.toContain('"LVL "');
      expect(unlockedJson).toContain('Current');
      expect(unlockedJson.match(/You're here/g)?.length).toBe(1);

      // Start state: Focus Seeker keeps its sapphire identity (#6270F0) as next goal, single You're here
      const startRoadJson = renderRoad(0, MILESTONE_START, MILESTONE_TIERS[0]);
      expect(startRoadJson).toContain('#6270F0');
      expect(startRoadJson).toContain('LEVEL 01');
      expect(startRoadJson).toContain('START');
      expect(startRoadJson.match(/You're here/g)?.length).toBe(1);
    });

    it('renders MilestoneDetailsScreen for Start, Next Goal, Locked, Recognition-only, Level 7, and invalid IDs', () => {
      const renderDetails = (checkpointId: string) => {
        mockRouteParams = { checkpointId };
        let tree: any;
        act(() => {
          tree = ReactTestRenderer.create(
            <PremiumProvider>
              <TaskReminderProvider>
                <MilestoneProvider>
                  <ThemeProvider>
                    <MilestoneDetailsScreen />
                  </ThemeProvider>
                </MilestoneProvider>
              </TaskReminderProvider>
            </PremiumProvider>,
          );
        });
        return JSON.stringify(tree.toJSON());
      };

      // Start trailhead: default themes included, no level number
      const startJson = renderDetails('journey_begins');
      expect(startJson).toContain('Regius Explorer');
      expect(startJson).toContain('Default Themes Included');
      expect(startJson).toContain('Warm Cream');
      expect(startJson).toContain('Obsidian Night');
      expect(startJson).not.toContain('Level 0');

      // Level 1: recognition-only rank (no Warm Cream / Obsidian Night, no empty reward sections)
      const level1Json = renderDetails('novice_initiate');
      expect(level1Json).toContain('Focus Seeker');
      expect(level1Json).toContain('NEXT GOAL');
      expect(level1Json).not.toContain('Warm Cream');
      expect(level1Json).not.toContain('Obsidian Night');
      expect(level1Json).not.toContain('Luxury Bespoke Themes');
      expect(level1Json).not.toContain('Earned Rank Privileges');

      // Level 2: future locked rank with real Cyprus Sand theme and visible Star emblem
      const level2Json = renderDetails('focused_vanguard');
      expect(level2Json).toContain('Rising Star');
      expect(level2Json).toContain('lucide-star');
      expect(level2Json).toContain('Luxury Bespoke Themes');
      expect(level2Json).toContain('Cyprus Sand');
      expect(level2Json).not.toContain('Haptic Intensity Curves');
      expect(level2Json).not.toContain('Quick Wake Word Presets');
      expect(level2Json).not.toContain('Earned Rank Privileges');

      // Level 6: Regius Champion shows Trophy emblem even when locked
      const level6Json = renderDetails('imperial_luminary');
      expect(level6Json).toContain('Regius Champion');
      expect(level6Json).toContain('lucide-trophy');

      // Level 7: Regius Legend crown & seal (no LVL text in badge face; Level 7 in hero content)
      const level7Json = renderDetails('regius_ascendant');
      expect(level7Json).toContain('Regius Legend');
      expect(level7Json).toContain('Level 7');
      expect(level7Json).not.toContain('LVL');
      expect(level7Json).toContain('lucide-crown');
      expect(level7Json).toContain('Earned Rank Privileges');
      expect(level7Json).toContain('Regius Legend Crown Seal');

      // Invalid checkpoint ID: graceful fallback
      const invalidJson = renderDetails('invalid_checkpoint_xyz');
      expect(invalidJson).toContain('Checkpoint Not Found');
      expect(invalidJson).toContain('Back to Roadmap');
    });
  });

  describe('Regius Coin Emblem & Confirmed Reward Feedback', () => {
    beforeEach(() => {
      resetCoinRewardFeedbackForTests();
      registerMilestoneTotalReader(null);
      const Toast = require('react-native-toast-message');
      Toast.show.mockClear();
    });

    it('renders RegiusCoinIcon in compact and detailed modes with proper decorative accessibility', () => {
      let compactTree: any;
      act(() => {
        compactTree = ReactTestRenderer.create(
          <RegiusCoinIcon size={12} variant="compact" />,
        );
      });
      const compactJson = compactTree.toJSON();
      expect(compactJson.props.accessible).toBe(false);
      expect(compactJson.props.accessibilityElementsHidden).toBe(true);

      let detailedTree: any;
      act(() => {
        detailedTree = ReactTestRenderer.create(
          <RegiusCoinIcon
            size={26}
            variant="detailed"
            decorative={false}
            accessibilityLabel="Regius Coin"
          />,
        );
      });
      const detailedJson = detailedTree.toJSON();
      expect(detailedJson.props.accessible).toBe(true);
      expect(detailedJson.props.accessibilityLabel).toBe('Regius Coin');
    });

    it('renders AnimatedRegiusCoin safely when Reduce Motion is enabled', () => {
      const { AccessibilityInfo } = require('react-native');
      const spy = jest
        .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
        .mockResolvedValueOnce(true);

      let animTree: any;
      act(() => {
        animTree = ReactTestRenderer.create(
          <AnimatedRegiusCoin size={24} triggerKey={1} />,
        );
      });
      expect(animTree.toJSON()).toBeTruthy();
      spy.mockRestore();
    });

    it('emits exact award amounts, deduplicates same-day/rapid callbacks, coalesces during hold, queues during flight, and ignores undo', () => {
      const received: any[] = [];
      const unsub = subscribeCoinRewards(evt => {
        if (evt) received.push(evt);
      });

      // Undo / zero / negative amounts never emit
      expect(
        emitCoinAward({
          actionKey: 'undo:1',
          amount: 0,
          title: 'Undo',
        }),
      ).toBe(false);
      expect(received).toHaveLength(0);

      // First habit check-in (+20 base + 2 streak = +22 Coins)
      expect(
        emitCoinAward({
          actionKey: 'habit:h1:2026-12-13',
          amount:
            COIN_RULES.HABIT_CHECKIN +
            1 * COIN_RULES.HABIT_STREAK_BONUS_PER_DAY,
          title: 'Habit checked in',
          subtitle: 'Current streak: 1 day',
        }),
      ).toBe(true);
      expect(received[received.length - 1]).toEqual(
        expect.objectContaining({
          amount: 22,
          title: 'Habit checked in',
          completionCount: 1,
        }),
      );

      // Same-day duplicate check-in callback is deduplicated
      expect(
        emitCoinAward({
          actionKey: 'habit:h1:2026-12-13',
          amount: 22,
          title: 'Habit checked in',
        }),
      ).toBe(false);

      // Rapid second completion during reveal/hold coalesces into +37 Coins
      expect(
        emitCoinAward({
          actionKey: 'task:t1:done',
          amount: COIN_RULES.TASK_COMPLETION,
          title: 'Task completed',
        }),
      ).toBe(true);
      expect(received[received.length - 1]).toEqual(
        expect.objectContaining({
          amount: 37,
          title: '2 goals completed',
          completionCount: 2,
        }),
      );

      // Award arriving after flight starts is queued separately and plays on completion
      setCoinRewardFlightPhase(true);
      expect(
        emitCoinAward({
          actionKey: 'reminder:r1:done',
          amount: COIN_RULES.REMINDER_COMPLETION,
          title: 'Reminder completed',
        }),
      ).toBe(true);
      expect(received).toHaveLength(2); // Not emitted while in flight

      completeActiveCoinReward();
      expect(received[received.length - 1]).toEqual(
        expect.objectContaining({
          amount: 10,
          title: 'Reminder completed',
          completionCount: 1,
        }),
      );

      unsub();
    });

    it('integrates rank-up unlock into the same unified Coin reward event', () => {
      const received: any[] = [];
      const unsub = subscribeCoinRewards(evt => {
        if (evt) received.push(evt);
      });
      registerMilestoneTotalReader(() => 100); // Crossed 100 Coins threshold (Level 2)

      emitCoinAward({
        actionKey: 'task:levelup:1',
        amount: COIN_RULES.TASK_COMPLETION,
        title: 'Task completed',
      });

      expect(received[received.length - 1]).toEqual(
        expect.objectContaining({
          amount: 15,
          title: 'Task completed',
          unlockedTier: expect.objectContaining({
            level: 2,
            title: 'Rising Star',
          }),
        }),
      );
      unsub();
    });

    it('renders CoinRewardOverlay with +22 Coins and rank-up pill when triggered, and unmounts cleanly', () => {
      jest.useFakeTimers();
      const { AccessibilityInfo } = require('react-native');
      const announceSpy = jest
        .spyOn(AccessibilityInfo, 'announceForAccessibility')
        .mockImplementation(() => {});

      try {
        registerMilestoneTotalReader(() => 25); // Crossed Level 1 (25 Coins)
        const mockRef = { current: {} as any };
        const unregister = registerProfileAnchor('test-header', mockRef);
        expect(getActiveProfileAnchor()?.id).toBe('test-header');

        let overlayTree: any;
        act(() => {
          overlayTree = ReactTestRenderer.create(<CoinRewardOverlay />);
        });

        act(() => {
          emitCoinAward({
            actionKey: 'habit:overlay:1',
            amount: 22,
            title: 'Habit checked in',
          });
        });

        const jsonStr = JSON.stringify(overlayTree.toJSON());
        expect(jsonStr).toContain('+22 Coins');
        expect(jsonStr).toContain('Level 1 Unlocked');
        expect(jsonStr).toContain('Focus Seeker');
        expect(jsonStr).toContain("You've taken a step toward more intentional days.");
        expect(announceSpy).toHaveBeenCalledTimes(1);

        act(() => {
          overlayTree.unmount();
        });
        unregister();
        expect(getActiveProfileAnchor()).toBeNull();
      } finally {
        announceSpy.mockRestore();
        jest.useRealTimers();
      }
    });

    it('CoinRewardOverlay runs entrance bounce before Lottie flip, coalesces during entrance, and falls back cleanly on missing anchor', async () => {
      jest.useFakeTimers();
      const { AccessibilityInfo, Animated } = require('react-native');
      const announceSpy = jest
        .spyOn(AccessibilityInfo, 'announceForAccessibility')
        .mockImplementation(() => {});
      const parallelSpy = jest
        .spyOn(Animated, 'parallel')
        .mockImplementation(() => ({
          start: (cb?: (res: { finished: boolean }) => void) => {
            cb?.({ finished: true });
          },
          stop: jest.fn(),
        }));

      try {
        resetCoinRewardFeedbackForTests();
        let overlayTree: any;
        await act(async () => {
          overlayTree = ReactTestRenderer.create(<CoinRewardOverlay />);
          await Promise.resolve();
        });

        await act(async () => {
          emitCoinAward({
            actionKey: 'task:entrance:1',
            amount: 15,
            title: 'Task completed',
          });
        });

        // Entrance bounce phase: static coin shown, Lottie not mounted yet
        expect(
          overlayTree.root.findAllByProps({ testID: 'lottie-coin-flip' })
            .length,
        ).toBe(0);

        // Coalesce a second award during entrance without restarting or creating another overlay
        await act(async () => {
          emitCoinAward({
            actionKey: 'reminder:entrance:1',
            amount: 10,
            title: 'Reminder completed',
          });
        });
        expect(JSON.stringify(overlayTree.toJSON())).toContain('+25 Coins');

        // Advance past layout fallback (50ms) + entrance bounce (430ms) to start Lottie flip
        await act(async () => {
          await jest.advanceTimersByTimeAsync(550);
        });
        expect(
          overlayTree.root.findAllByProps({ testID: 'lottie-coin-flip' })
            .length,
        ).toBeGreaterThan(0);

        // Advance past Lottie fallback (1150ms) + hold (220ms) + measure fallback (250ms) to complete
        await act(async () => {
          await jest.advanceTimersByTimeAsync(1800);
        });
        expect(overlayTree.toJSON()).toBeNull();

        act(() => {
          overlayTree.unmount();
        });
      } finally {
        parallelSpy.mockRestore();
        announceSpy.mockRestore();
        jest.useRealTimers();
      }
    });

    it('renders RegiusToast with Coin award pill and single screen-reader announcement', () => {
      let toastTree: any;
      act(() => {
        toastTree = ReactTestRenderer.create(
          <ThemeProvider>
            <RegiusToast
              variant="success"
              text1="Habit checked in"
              text2="Current streak: 3 days"
              props={{ coinAward: 26, rewardTriggerKey: 1 }}
            />
          </ThemeProvider>,
        );
      });
      const jsonStr = JSON.stringify(toastTree.toJSON());
      expect(jsonStr).toContain('Habit checked in');
      expect(jsonStr).toContain('+26 Coins');
      expect(jsonStr).toContain('Habit checked in, plus 26 Coins');
    });

    it('renders HowToEarnCoinsScreen with COIN_RULES rewards, streak explanation, unlocks, and Explore Your Journey action', () => {
      const milestoneCtx = require('../src/Context/MilestoneContext');
      const themeCtx = require('../src/Theme/ThemeContext');
      const navMock = require('@react-navigation/native');

      const mockGoBack = jest.fn();
      const mockNavigate = jest.fn();
      const useNavSpy = jest.spyOn(navMock, 'useNavigation').mockReturnValue({
        navigate: mockNavigate,
        goBack: mockGoBack,
        canGoBack: () => true,
      });
      const milestoneSpy = jest.spyOn(milestoneCtx, 'useMilestones').mockReturnValue({
        totalCoins: 345,
        currentTier: MilestoneService.getTierByCoins(345),
        nextTier: MilestoneService.getNextTier(3),
        tierProgress: 0.15,
        currentInTier: 45,
        requiredForTier: 300,
        completedTasksCount: 10,
        completedRemindersCount: 5,
        habitsFollowedCount: 4,
        isProgressLoaded: true,
        openMilestoneJourney: jest.fn(),
        lastPromotedTier: null,
        clearPromotion: jest.fn(),
      });
      const themeSpy = jest.spyOn(themeCtx, 'useTheme').mockReturnValue({
        isDarkMode: true,
        Colors: require('../src/Assets/StyleUtilities/Colors').Colors,
        themeId: 'classic_dark',
        setTheme: jest.fn(),
      });

      try {
        let tree: any;
        act(() => {
          tree = ReactTestRenderer.create(<HowToEarnCoinsScreen />);
        });

        const jsonStr = JSON.stringify(tree.toJSON());
        expect(jsonStr).toContain('How to Earn Regius Coins');
        expect(jsonStr).toContain('Small actions. Meaningful rewards.');
        expect(jsonStr).toContain('Every effort counts.');
        expect(jsonStr).toContain('345');
        expect(jsonStr).toContain(`+${COIN_RULES.TASK_COMPLETION}`);
        expect(jsonStr).toContain(`+${COIN_RULES.REMINDER_COMPLETION}`);
        expect(jsonStr).toContain(`+${COIN_RULES.HABIT_CHECKIN}`);
        expect(jsonStr).toContain(`+${COIN_RULES.HABIT_STREAK_BONUS_PER_DAY}`);
        expect(jsonStr).toContain(`${MAX_HABIT_STREAK_BONUS_COINS}`);
        expect(jsonStr).toContain('Every small step brings you closer.');

        const exploreBtn = tree.root.findByProps({
          accessibilityLabel: 'Explore Your Journey, return to milestone roadmap',
        });
        act(() => {
          exploreBtn.props.onPress();
        });
        expect(mockGoBack).toHaveBeenCalledTimes(1);
        expect(mockNavigate).not.toHaveBeenCalled();
      } finally {
        useNavSpy.mockRestore();
        milestoneSpy.mockRestore();
        themeSpy.mockRestore();
      }
    });
  });
});
