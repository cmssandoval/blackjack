import type { HandScore, RoundResult } from '@/types/blackjack';
import type { Stats } from '@/schemas/stats';
import { EMPTY_STATS, parseStats } from '@/schemas/stats';

export const STATS_STORAGE_KEY = 'blackjack.stats.v1';

export const loadStats = (
  storage: Pick<Storage, 'getItem'> = window.localStorage,
): Stats => {
  try {
    const raw = storage.getItem(STATS_STORAGE_KEY);

    if (raw === null) {
      return EMPTY_STATS;
    }

    return parseStats(JSON.parse(raw));
  } catch {
    return EMPTY_STATS;
  }
};

export const saveStats = (
  stats: Stats,
  storage: Pick<Storage, 'setItem'> = window.localStorage,
): void => {
  try {
    storage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Almacenamiento lleno o bloqueado: la partida sigue en memoria.
  }
};

export const resetStats = (
  storage: Pick<Storage, 'removeItem'> = window.localStorage,
): Stats => {
  try {
    storage.removeItem(STATS_STORAGE_KEY);
  } catch {
    // Almacenamiento bloqueado: se devuelve un estado vacío igualmente.
  }

  return EMPTY_STATS;
};

export interface RoundSnapshot {
  readonly result: RoundResult;
  readonly playerScore: HandScore;
  readonly dealerScore: HandScore;
}

/** Acumula una ronda terminada; no muta las estadísticas recibidas. */
export const recordRound = (stats: Stats, snapshot: RoundSnapshot): Stats => {
  const { winner } = snapshot.result;
  const won = winner === 'player';
  const currentStreak = won ? stats.currentStreak + 1 : 0;

  return {
    roundsPlayed: stats.roundsPlayed + 1,
    wins: stats.wins + (won ? 1 : 0),
    losses: stats.losses + (winner === 'dealer' ? 1 : 0),
    pushes: stats.pushes + (winner === 'push' ? 1 : 0),
    currentStreak,
    bestStreak: Math.max(stats.bestStreak, currentStreak),
    playerBlackjacks:
      stats.playerBlackjacks + (snapshot.playerScore.isBlackjack ? 1 : 0),
    playerBusts: stats.playerBusts + (snapshot.playerScore.isBust ? 1 : 0),
    dealerBusts: stats.dealerBusts + (snapshot.dealerScore.isBust ? 1 : 0),
  };
};
