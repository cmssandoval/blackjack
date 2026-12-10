import type { Card, CardId, Rank, Suit } from '@/types/blackjack';

/** Construye una carta de test con palo por defecto. */
export const card = (rank: Rank, suit: Suit = 'S'): Card => ({
  id: `${rank}${suit}` as CardId,
  rank,
  suit,
});

/** Construye una mano de test a partir de sus rangos. */
export const hand = (...ranks: Rank[]): Card[] => ranks.map((rank) => card(rank));

/** RNG determinista (xorshift32) para pruebas de barajado. */
export const createSeededRandom = (seed: number): (() => number) => {
  let state = seed | 0;

  if (state === 0) {
    state = 0x9e3779b9;
  }

  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return (state >>> 0) / 4294967296;
  };
};
