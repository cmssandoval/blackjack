import { describe, expect, it, vi } from 'vitest';
import {
  EMPTY_STATS,
  isStats,
  parseStats,
} from '@/schemas/stats';
import type { Stats } from '@/schemas/stats';
import { scoreHand } from '@/utils/blackjack/score';
import {
  loadStats,
  recordRound,
  resetStats,
  saveStats,
  STATS_STORAGE_KEY,
} from '@/utils/stats';
import { hand } from '../helpers/cards';

const validStats: Stats = {
  ...EMPTY_STATS,
  roundsPlayed: 3,
  wins: 2,
  losses: 1,
  currentStreak: 1,
  bestStreak: 2,
  playerBlackjacks: 1,
  playerBusts: 1,
  dealerBusts: 2,
};

const score = (...ranks: Parameters<typeof hand>[0][]) =>
  scoreHand(hand(...ranks));

const createStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));

  return {
    getItem: vi.fn((key: string) => data.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      data.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      data.delete(key);
    }),
    data,
  };
};

describe('isStats', () => {
  it('accepts a coherent stats object', () => {
    expect(isStats(validStats)).toBe(true);
    expect(isStats(EMPTY_STATS)).toBe(true);
  });

  it.each([
    ['null', null],
    ['a string', 'stats'],
    ['an array', []],
    ['a missing key', { ...validStats, wins: undefined }],
    ['a negative count', { ...validStats, wins: -1 }],
    ['a non-integer count', { ...validStats, wins: 1.5 }],
    ['a non-number count', { ...validStats, wins: '2' }],
    [
      'inconsistent totals',
      { ...validStats, roundsPlayed: 10 },
    ],
    [
      'a streak above the best',
      { ...validStats, currentStreak: 5 },
    ],
  ])('rejects %s', (_label, value) => {
    expect(isStats(value)).toBe(false);
  });
});

describe('parseStats', () => {
  it('returns the parsed stats when valid', () => {
    expect(parseStats(validStats)).toBe(validStats);
  });

  it('falls back to empty stats when invalid', () => {
    expect(parseStats({ roundsPlayed: 'nope' })).toBe(EMPTY_STATS);
  });
});

describe('loadStats', () => {
  it('returns empty stats when there is nothing stored', () => {
    const storage = createStorage();

    expect(loadStats(storage)).toBe(EMPTY_STATS);
  });

  it('returns the stored stats', () => {
    const storage = createStorage({
      [STATS_STORAGE_KEY]: JSON.stringify(validStats),
    });

    expect(loadStats(storage)).toEqual(validStats);
  });

  it('falls back safely when the stored JSON is corrupt', () => {
    const storage = createStorage({ [STATS_STORAGE_KEY]: '{oops' });

    expect(loadStats(storage)).toBe(EMPTY_STATS);
  });

  it('falls back safely when the stored data is incompatible', () => {
    const storage = createStorage({
      [STATS_STORAGE_KEY]: JSON.stringify({ roundsPlayed: 1 }),
    });

    expect(loadStats(storage)).toBe(EMPTY_STATS);
  });

  it('falls back safely when storage throws', () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error('blocked');
      }),
    };

    expect(loadStats(storage)).toBe(EMPTY_STATS);
  });
});

describe('saveStats', () => {
  it('serializes the stats under the versioned key', () => {
    const storage = createStorage();

    saveStats(validStats, storage);

    expect(storage.setItem).toHaveBeenCalledWith(
      STATS_STORAGE_KEY,
      JSON.stringify(validStats),
    );
    expect(
      JSON.parse(storage.data.get(STATS_STORAGE_KEY) ?? ''),
    ).toEqual(validStats);
  });

  it('ignores storage failures', () => {
    const storage = {
      setItem: vi.fn(() => {
        throw new Error('quota exceeded');
      }),
    };

    expect(() => saveStats(validStats, storage)).not.toThrow();
  });
});

describe('resetStats', () => {
  it('removes the key and returns empty stats', () => {
    const storage = createStorage({
      [STATS_STORAGE_KEY]: JSON.stringify(validStats),
    });

    expect(resetStats(storage)).toBe(EMPTY_STATS);
    expect(storage.removeItem).toHaveBeenCalledWith(STATS_STORAGE_KEY);
    expect(storage.data.has(STATS_STORAGE_KEY)).toBe(false);
  });

  it('returns empty stats even when storage throws', () => {
    const storage = {
      removeItem: vi.fn(() => {
        throw new Error('blocked');
      }),
    };

    expect(resetStats(storage)).toBe(EMPTY_STATS);
  });
});

describe('recordRound', () => {
  it('counts a win, the streak and the blackjack', () => {
    const next = recordRound(EMPTY_STATS, {
      result: { winner: 'player', reason: 'player-blackjack' },
      playerScore: score('A', 'K'),
      dealerScore: score('10', '9'),
    });

    expect(next).toEqual({
      ...EMPTY_STATS,
      roundsPlayed: 1,
      wins: 1,
      currentStreak: 1,
      bestStreak: 1,
      playerBlackjacks: 1,
    });
  });

  it('counts a dealer bust in player wins', () => {
    const next = recordRound(EMPTY_STATS, {
      result: { winner: 'player', reason: 'dealer-bust' },
      playerScore: score('10', '8'),
      dealerScore: score('10', '6', '9'),
    });

    expect(next.wins).toBe(1);
    expect(next.dealerBusts).toBe(1);
    expect(next.playerBusts).toBe(0);
  });

  it('resets the current streak on a loss but keeps the best', () => {
    const next = recordRound(
      { ...validStats, roundsPlayed: 3, wins: 2, losses: 1, currentStreak: 2, bestStreak: 2 },
      {
        result: { winner: 'dealer', reason: 'dealer-higher-total' },
        playerScore: score('10', '8'),
        dealerScore: score('10', '9'),
      },
    );

    expect(next.roundsPlayed).toBe(4);
    expect(next.losses).toBe(2);
    expect(next.currentStreak).toBe(0);
    expect(next.bestStreak).toBe(2);
  });

  it('counts a push and resets the current streak', () => {
    const next = recordRound(validStats, {
      result: { winner: 'push', reason: 'equal-total' },
      playerScore: score('10', '8'),
      dealerScore: score('9', '9'),
    });

    expect(next.pushes).toBe(1);
    expect(next.currentStreak).toBe(0);
    expect(next.bestStreak).toBe(2);
  });

  it('counts the player bust', () => {
    const next = recordRound(EMPTY_STATS, {
      result: { winner: 'dealer', reason: 'player-bust' },
      playerScore: score('10', '6', '9'),
      dealerScore: score('10', '9'),
    });

    expect(next.losses).toBe(1);
    expect(next.playerBusts).toBe(1);
  });

  it('raises the best streak when the current one grows', () => {
    const next = recordRound(
      { ...validStats, currentStreak: 2, bestStreak: 2 },
      {
        result: { winner: 'player', reason: 'player-higher-total' },
        playerScore: score('10', '9'),
        dealerScore: score('10', '8'),
      },
    );

    expect(next.currentStreak).toBe(3);
    expect(next.bestStreak).toBe(3);
  });

  it('does not mutate the received stats', () => {
    const previous = { ...EMPTY_STATS };
    const next = recordRound(previous, {
      result: { winner: 'player', reason: 'player-higher-total' },
      playerScore: score('10', '9'),
      dealerScore: score('10', '8'),
    });

    expect(next).not.toBe(previous);
    expect(previous).toEqual(EMPTY_STATS);
  });
});
