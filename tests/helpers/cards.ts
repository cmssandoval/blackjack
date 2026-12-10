import type { Card, CardId, Rank, Suit } from '@/types/blackjack';
import { createDeck } from '@/utils/blackjack/deck';

/** Construye una carta de test con palo por defecto. */
export const card = (rank: Rank, suit: Suit = 'S'): Card => ({
  id: `${rank}${suit}` as CardId,
  rank,
  suit,
});

/** Construye una mano de test a partir de sus rangos. */
export const hand = (...ranks: Rank[]): Card[] => ranks.map((rank) => card(rank));

/**
 * Coloca estas cartas al frente de un mazo completo, sin duplicar ids.
 * El reparto toma desde el inicio del arreglo.
 */
export const deckStartingWith = (...cards: Card[]): Card[] => {
  const used = new Set(cards.map((item) => item.id));

  return [...cards, ...createDeck().filter((item) => !used.has(item.id))];
};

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
