import React from 'react';
import { View } from 'react-native';
import {
  MilestoneService,
  MilestoneTier,
} from './MilestoneService';

export interface CoinAwardPayload {
  actionKey: string;
  amount: number;
  title: string;
  subtitle?: string;
}

export interface CoinRewardEvent {
  id: number;
  amount: number;
  title: string;
  subtitle?: string;
  unlockedTier: MilestoneTier | null;
  completionCount: number;
}

export interface ProfileAnchorEntry {
  id: string;
  ref: React.RefObject<any>;
  onPulse?: () => void;
}

type TotalCoinsReader = () => number;
type RewardListener = (event: CoinRewardEvent | null) => void;

const DEDUP_WINDOW_MS = 1500;
const MAX_QUEUED_EVENTS = 3;

let totalCoinsReader: TotalCoinsReader | null = null;
const recentActionKeys = new Map<string, number>();
const rewardListeners = new Set<RewardListener>();
const profileAnchors: ProfileAnchorEntry[] = [];

let nextEventId = 1;
let activeEvent: CoinRewardEvent | null = null;
let isActiveInFlight = false;
const queuedEvents: CoinRewardEvent[] = [];

function pruneExpiredDedupKeys(now: number): void {
  for (const [key, ts] of recentActionKeys.entries()) {
    if (now - ts > DEDUP_WINDOW_MS) {
      recentActionKeys.delete(key);
    }
  }
}

function notifyListeners(): void {
  const snapshot = activeEvent ? { ...activeEvent } : null;
  rewardListeners.forEach(listener => {
    listener(snapshot);
  });
}

export function registerMilestoneTotalReader(
  reader: TotalCoinsReader | null,
): void {
  totalCoinsReader = reader;
}

export function subscribeCoinRewards(listener: RewardListener): () => void {
  rewardListeners.add(listener);
  if (activeEvent) {
    listener({ ...activeEvent });
  }
  return () => {
    rewardListeners.delete(listener);
  };
}

/**
 * Registers a visible top-right Profile badge/avatar anchor for Coin flight.
 * Latest mounted anchor takes priority; unmounts automatically unregister.
 */
export function registerProfileAnchor(
  id: string,
  ref: React.RefObject<any>,
  onPulse?: () => void,
): () => void {
  const entry: ProfileAnchorEntry = { id, ref, onPulse };
  profileAnchors.push(entry);
  return () => {
    const idx = profileAnchors.lastIndexOf(entry);
    if (idx !== -1) {
      profileAnchors.splice(idx, 1);
    }
  };
}

export function getActiveProfileAnchor(): ProfileAnchorEntry | null {
  for (let i = profileAnchors.length - 1; i >= 0; i--) {
    if (profileAnchors[i].ref.current) {
      return profileAnchors[i];
    }
  }
  return null;
}

export function setCoinRewardFlightPhase(inFlight: boolean): void {
  isActiveInFlight = inFlight;
}

export function completeActiveCoinReward(): void {
  isActiveInFlight = false;
  if (queuedEvents.length > 0) {
    activeEvent = queuedEvents.shift() || null;
  } else {
    activeEvent = null;
  }
  notifyListeners();
}

/**
 * Presentation-only Coin reward feedback.
 * Deduplicates rapid identical callbacks, coalesces rewards during reveal/hold,
 * bounds queued rewards during flight, and detects rank-ups without crediting Coins.
 */
export function emitCoinAward(payload: CoinAwardPayload): boolean {
  const { actionKey, amount, title, subtitle } = payload;
  if (!Number.isFinite(amount) || amount <= 0) {
    return false;
  }

  const now = Date.now();
  pruneExpiredDedupKeys(now);

  if (actionKey) {
    const lastTs = recentActionKeys.get(actionKey);
    if (typeof lastTs === 'number' && now - lastTs < DEDUP_WINDOW_MS) {
      return false;
    }
    recentActionKeys.set(actionKey, now);
  }

  let unlockedTier: MilestoneTier | null = null;
  if (totalCoinsReader) {
    const currentTotal = totalCoinsReader();
    const prevTotal = Math.max(0, currentTotal - amount);
    const prevTier = MilestoneService.getTierByCoins(prevTotal);
    const nextTier = MilestoneService.getTierByCoins(currentTotal);
    if (nextTier.level > prevTier.level) {
      unlockedTier = nextTier;
    }
  }

  // Coalesce while active event is still in Reveal or Hold (not yet flying)
  if (activeEvent && !isActiveInFlight) {
    activeEvent = {
      ...activeEvent,
      amount: activeEvent.amount + amount,
      completionCount: activeEvent.completionCount + 1,
      title:
        activeEvent.completionCount + 1 > 1
          ? `${activeEvent.completionCount + 1} goals completed`
          : title,
      subtitle: undefined,
      unlockedTier:
        unlockedTier &&
        (!activeEvent.unlockedTier ||
          unlockedTier.level > activeEvent.unlockedTier.level)
          ? unlockedTier
          : activeEvent.unlockedTier,
    };
    notifyListeners();
    return true;
  }

  const newEvent: CoinRewardEvent = {
    id: nextEventId++,
    amount,
    title,
    subtitle,
    unlockedTier,
    completionCount: 1,
  };

  if (activeEvent && isActiveInFlight) {
    if (queuedEvents.length >= MAX_QUEUED_EVENTS) {
      // Coalesce into the last queued item to keep the queue bounded
      const last = queuedEvents[queuedEvents.length - 1];
      last.amount += amount;
      last.completionCount += 1;
      last.title = `${last.completionCount} goals completed`;
      if (
        unlockedTier &&
        (!last.unlockedTier || unlockedTier.level > last.unlockedTier.level)
      ) {
        last.unlockedTier = unlockedTier;
      }
    } else {
      queuedEvents.push(newEvent);
    }
    return true;
  }

  activeEvent = newEvent;
  isActiveInFlight = false;
  notifyListeners();
  return true;
}

export function resetCoinRewardFeedbackForTests(): void {
  recentActionKeys.clear();
  rewardListeners.clear();
  profileAnchors.length = 0;
  activeEvent = null;
  isActiveInFlight = false;
  queuedEvents.length = 0;
  nextEventId = 1;
}
