import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../Assets/StyleUtilities/Colors';

export type MilestoneEmblemId =
  | 'compass'
  | 'focus'
  | 'star'
  | 'momentum'
  | 'lightning'
  | 'target'
  | 'champion'
  | 'crown';

export interface MilestoneTier {
  id: string;
  level: number;
  title: string;
  subtitle: string;
  encouragement: string;
  promotionMessage?: string;
  emblemId: MilestoneEmblemId;
  isFinalMilestone?: boolean;
  minCoins: number;
  maxCoins: number; // -1 for max level
  badgeVariant: 'neutral' | 'yellow' | 'green' | 'purple' | 'orange' | 'red';
  accentColor: string;
  unlockedThemes: { id: string; name: string; hex: string; desc: string }[];
  unlockedFeatures: { id: string; name: string; desc: string }[];
}

export const MILESTONE_START: MilestoneTier = {
  id: 'journey_begins',
  level: 0,
  title: 'Regius Explorer',
  subtitle: 'Every remarkable journey starts with a decision.',
  encouragement: 'Your adventure starts here.',
  emblemId: 'compass',
  isFinalMilestone: false,
  minCoins: 0,
  maxCoins: 25,
  badgeVariant: 'neutral',
  accentColor: Colors.MilestoneSlate,
  unlockedThemes: [
    {
      id: 'classic_light',
      name: 'Warm Cream',
      hex: Colors.CreamBackground,
      desc: 'Default warm cream canvas, available from Start',
    },
    {
      id: 'classic_dark',
      name: 'Obsidian Night',
      hex: Colors.DarkBackground,
      desc: 'Signature obsidian dark mode, available from Start',
    },
  ],
  unlockedFeatures: [],
};

export const MILESTONE_TIERS: MilestoneTier[] = [
  {
    id: 'novice_initiate',
    level: 1,
    title: 'Focus Seeker',
    subtitle: 'Turning attention into intention.',
    encouragement: 'Every intentional step moves you forward.',
    promotionMessage: "You've taken a step toward more intentional days.",
    emblemId: 'focus',
    minCoins: 25,
    maxCoins: 100,
    badgeVariant: 'neutral',
    accentColor: Colors.EmblemCobaltBlue,
    unlockedThemes: [],
    unlockedFeatures: [],
  },
  {
    id: 'focused_vanguard',
    level: 2,
    title: 'Rising Star',
    subtitle: 'Small efforts are becoming meaningful progress.',
    encouragement: 'Small efforts are adding up.',
    promotionMessage: 'Your efforts are beginning to shine.',
    emblemId: 'star',
    minCoins: 100,
    maxCoins: 300,
    badgeVariant: 'purple',
    accentColor: Colors.LavenderPurple,
    unlockedThemes: [
      {
        id: 'cyprus_sand',
        name: 'Cyprus Sand',
        hex: Colors.CyprusTeal,
        desc: 'Deep cyprus teal canvas with luminous sand accents',
      },
    ],
    unlockedFeatures: [],
  },
  {
    id: 'habitual_artisan',
    level: 3,
    title: 'Momentum Builder',
    subtitle: 'Building consistency, one step at a time.',
    encouragement: 'Steady consistency is carrying you forward.',
    promotionMessage: "You're building something remarkable.",
    emblemId: 'momentum',
    minCoins: 300,
    maxCoins: 600,
    badgeVariant: 'green',
    accentColor: Colors.EmeraldVibrant,
    unlockedThemes: [
      {
        id: 'emerald_velvet',
        name: 'Emerald Velvet',
        hex: Colors.MilestoneForestSwatch,
        desc: 'Deep imperial emerald tones with mint luster',
      },
    ],
    unlockedFeatures: [],
  },
  {
    id: 'productive_master',
    level: 4,
    title: 'Productive Master',
    subtitle: 'Making every meaningful effort count.',
    encouragement: 'Your steady effort is making a difference.',
    promotionMessage: "You're making meaningful progress count.",
    emblemId: 'lightning',
    minCoins: 600,
    maxCoins: 1000,
    badgeVariant: 'orange',
    accentColor: Colors.HabitBurnishedAmber,
    unlockedThemes: [
      {
        id: 'celestial_azure',
        name: 'Celestial Azure',
        hex: Colors.MilestoneNavySwatch,
        desc: 'Royal sapphire navy with celestial lavender highlights',
      },
    ],
    unlockedFeatures: [],
  },
  {
    id: 'regius_sovereign',
    level: 5,
    title: 'Goal Master',
    subtitle: 'Turning ambitions into accomplishments.',
    encouragement: 'Your goals are taking shape through steady action.',
    promotionMessage: "Look at what you've accomplished.",
    emblemId: 'target',
    minCoins: 1000,
    maxCoins: 1500,
    badgeVariant: 'red',
    accentColor: Colors.CrimsonPulse,
    unlockedThemes: [
      {
        id: 'obsidian_gold',
        name: 'Obsidian Sovereign',
        hex: Colors.MilestoneOnyxSwatch,
        desc: 'High-gloss jet black accented with pure 24K gold',
      },
    ],
    unlockedFeatures: [],
  },
  {
    id: 'imperial_luminary',
    level: 6,
    title: 'Regius Champion',
    subtitle: 'A remarkable journey of dedication and growth.',
    encouragement: 'Your dedication stands out at every turn.',
    promotionMessage: 'Your dedication deserves to be celebrated.',
    emblemId: 'champion',
    minCoins: 1500,
    maxCoins: 2200,
    badgeVariant: 'neutral',
    accentColor: Colors.Slate400,
    unlockedThemes: [],
    unlockedFeatures: [
      {
        id: 'luminary_crest',
        name: 'Champion Crest Insignia',
        desc: 'Distinguished platinum rank insignia on your journey roadmap',
      },
    ],
  },
  {
    id: 'regius_ascendant',
    level: 7,
    title: 'Regius Legend',
    subtitle: 'The crown of an extraordinary personal journey.',
    encouragement: 'Celebrate how far you have come.',
    promotionMessage: "You've earned the crown. Celebrate how far you've come.",
    emblemId: 'crown',
    isFinalMilestone: true,
    minCoins: 2200,
    maxCoins: -1, // Final Regius Legend milestone
    badgeVariant: 'yellow',
    accentColor: Colors.ObsidianGoldAntique,
    unlockedThemes: [],
    unlockedFeatures: [
      {
        id: 'ascendant_summit_seal',
        name: 'Regius Legend Crown Seal',
        desc: 'Highest earned achievement emblem crowned as Regius Legend',
      },
    ],
  },
];

export const ALL_MILESTONE_TIERS: MilestoneTier[] = [
  MILESTONE_START,
  ...MILESTONE_TIERS,
];

/** Maps legacy milestone display titles to their canonical stable IDs for backward compatibility. */
export const LEGACY_MILESTONE_TITLE_TO_ID: Record<string, string> = {
  'The Beginning': 'journey_begins',
  'First Steps': 'novice_initiate',
  'Rising Star': 'focused_vanguard',
  'Momentum Builder': 'habitual_artisan',
  Trailblazer: 'productive_master',
  'Goal Master': 'regius_sovereign',
  'Regius Ascendant': 'regius_ascendant',
};

export const COIN_RULES = {
  TASK_COMPLETION: 15,
  REMINDER_COMPLETION: 10,
  HABIT_CHECKIN: 20,
  HABIT_STREAK_BONUS_PER_DAY: 2,
};

export const MAX_HABIT_STREAK_BONUS_COINS = 40;

export function formatCoinUnit(amount: number): 'Coin' | 'Coins' {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return safe === 1 ? 'Coin' : 'Coins';
}

export function formatCoins(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safe.toLocaleString()} ${formatCoinUnit(safe)}`;
}

export const MILESTONE_STORAGE_KEY = '@regius_milestone_progression';

export interface MilestoneProgressData {
  historicalTasksCompleted: number;
  historicalRemindersCompleted: number;
  historicalHabitsCompleted: number;
  bonusCoins: number;
  migratedFromXp?: boolean;
  /** @deprecated Legacy persisted field; migrated 1:1 into bonusCoins on load. */
  bonusXp?: number;
}

export const DEFAULT_PROGRESS_DATA: MilestoneProgressData = {
  historicalTasksCompleted: 0,
  historicalRemindersCompleted: 0,
  historicalHabitsCompleted: 0,
  bonusCoins: 0,
  migratedFromXp: true,
};

const toSafeCount = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, value)
    : 0;

export class MilestoneService {
  static getCheckpointById(checkpointId: string): MilestoneTier | null {
    if (!checkpointId) {
      return null;
    }
    if (checkpointId === MILESTONE_START.id || checkpointId === 'start') {
      return MILESTONE_START;
    }
    return MILESTONE_TIERS.find(t => t.id === checkpointId) || null;
  }

  static getTierByLevel(level: number): MilestoneTier {
    if (!Number.isFinite(level) || level <= 0) {
      return MILESTONE_START;
    }
    return (
      MILESTONE_TIERS.find(t => t.level === Math.floor(level)) ||
      MILESTONE_TIERS[MILESTONE_TIERS.length - 1]
    );
  }

  static getCheckpointByLegacyTitle(legacyTitle: string): MilestoneTier | null {
    if (!legacyTitle) {
      return null;
    }
    const normalized = legacyTitle.trim().toLowerCase();
    // Resolve current canonical titles first so 'Regius Legend' deterministically maps to Level 7;
    // previous Level 6 ('imperial_luminary') is preserved via its stable ID and numeric level.
    const canonical = ALL_MILESTONE_TIERS.find(
      t => t.title.toLowerCase() === normalized,
    );
    if (canonical) {
      return canonical;
    }
    const mappedId = LEGACY_MILESTONE_TITLE_TO_ID[legacyTitle.trim()];
    return mappedId ? MilestoneService.getCheckpointById(mappedId) : null;
  }

  static getTierByCoins(coins: number): MilestoneTier {
    for (let i = MILESTONE_TIERS.length - 1; i >= 0; i--) {
      if (coins >= MILESTONE_TIERS[i].minCoins) {
        return MILESTONE_TIERS[i];
      }
    }
    return MILESTONE_START;
  }

  static getNextTier(currentLevel: number): MilestoneTier | null {
    if (currentLevel <= 0) {
      return MILESTONE_TIERS[0] || null;
    }
    const next = MILESTONE_TIERS.find(t => t.level === currentLevel + 1);
    return next || null;
  }

  static calculateTierProgress(
    coins: number,
    tier: MilestoneTier,
  ): { progress: number; currentInTier: number; requiredForTier: number } {
    if (tier.maxCoins === -1) {
      return {
        progress: 1.0,
        currentInTier: Math.max(0, coins - tier.minCoins),
        requiredForTier: 0,
      };
    }
    const requiredForTier = tier.maxCoins - tier.minCoins;
    const currentInTier = Math.max(0, coins - tier.minCoins);
    const progress = Math.min(
      1.0,
      Math.max(0.0, requiredForTier > 0 ? currentInTier / requiredForTier : 1.0),
    );
    return { progress, currentInTier, requiredForTier };
  }

  static async loadProgressData(): Promise<MilestoneProgressData> {
    try {
      const json = await AsyncStorage.getItem(MILESTONE_STORAGE_KEY);
      if (!json) {
        return { ...DEFAULT_PROGRESS_DATA };
      }

      const parsed = JSON.parse(json) as Partial<MilestoneProgressData> | null;
      if (!parsed || typeof parsed !== 'object') {
        return { ...DEFAULT_PROGRESS_DATA };
      }

      const hasBonusCoins =
        typeof parsed.bonusCoins === 'number' &&
        Number.isFinite(parsed.bonusCoins);
      const hasLegacyBonusXp =
        typeof parsed.bonusXp === 'number' && Number.isFinite(parsed.bonusXp);

      // Migrate legacy bonusXp 1:1 into bonusCoins once; never double-credit on relaunch.
      const bonusCoins =
        parsed.migratedFromXp === true || hasBonusCoins
          ? toSafeCount(parsed.bonusCoins)
          : hasLegacyBonusXp
          ? toSafeCount(parsed.bonusXp)
          : 0;

      const normalized: MilestoneProgressData = {
        historicalTasksCompleted: toSafeCount(parsed.historicalTasksCompleted),
        historicalRemindersCompleted: toSafeCount(
          parsed.historicalRemindersCompleted,
        ),
        historicalHabitsCompleted: toSafeCount(
          parsed.historicalHabitsCompleted,
        ),
        bonusCoins,
        migratedFromXp: true,
      };

      if (parsed.migratedFromXp !== true || !hasBonusCoins) {
        await MilestoneService.saveProgressData(normalized);
      }

      return normalized;
    } catch {
      // Fallback to default
    }
    return { ...DEFAULT_PROGRESS_DATA };
  }

  static async saveProgressData(data: MilestoneProgressData): Promise<void> {
    try {
      const payload: MilestoneProgressData = {
        historicalTasksCompleted: toSafeCount(data.historicalTasksCompleted),
        historicalRemindersCompleted: toSafeCount(
          data.historicalRemindersCompleted,
        ),
        historicalHabitsCompleted: toSafeCount(data.historicalHabitsCompleted),
        bonusCoins: toSafeCount(data.bonusCoins),
        migratedFromXp: true,
      };
      await AsyncStorage.setItem(MILESTONE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Silently ignore storage errors
    }
  }

  static isThemeUnlocked(
    themeId: string,
    currentLevel: number,
    isPremium: boolean,
  ): boolean {
    if (isPremium) return true;
    // Baseline light/dark themes remain unlocked at Start (0-24 Coins)
    if (themeId === 'classic_light' || themeId === 'classic_dark') {
      return true;
    }
    for (const tier of MILESTONE_TIERS) {
      if (tier.unlockedThemes.some(t => t.id === themeId)) {
        return currentLevel >= tier.level;
      }
    }
    return true; // default themes
  }

  static isFeatureUnlocked(
    featureId: string,
    currentLevel: number,
    isPremium: boolean,
  ): boolean {
    if (isPremium) return true;
    if (featureId === 'core_tasks' || featureId === 'standard_voice') {
      return true;
    }
    for (const tier of MILESTONE_TIERS) {
      if (tier.unlockedFeatures.some(f => f.id === featureId)) {
        return currentLevel >= tier.level;
      }
    }
    return true;
  }
}
