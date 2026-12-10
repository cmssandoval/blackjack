import type { Card, HandScore, Rank } from '@/types/blackjack';

/** Valor nominal de una carta; el As cuenta como 11 hasta que se ajuste. */
export const cardValue = (rank: Rank): number => {
  if (rank === 'A') {
    return 11;
  }

  if (isTenValueCard(rank)) {
    return 10;
  }

  return Number(rank);
};

export const isAce = (card: Card): boolean => card.rank === 'A';

/** Cartas que valen 10: 10, J, Q y K. */
export const isTenValueCard = (rank: Rank): boolean =>
  rank === '10' || rank === 'J' || rank === 'Q' || rank === 'K';

/**
 * Puntúa una mano con ases flexibles: se elige el mayor total que no supere 21.
 * `isBlackjack` solo aplica al natural de dos cartas (As + valor 10).
 */
export const scoreHand = (hand: readonly Card[]): HandScore => {
  let total = 0;
  let acesAsEleven = 0;

  for (const card of hand) {
    if (isAce(card)) {
      total += 11;
      acesAsEleven += 1;
    } else {
      total += cardValue(card.rank);
    }
  }

  let flexibleAces = acesAsEleven;

  while (total > 21 && flexibleAces > 0) {
    total -= 10;
    flexibleAces -= 1;
  }

  return {
    total,
    isSoft: flexibleAces > 0 && total <= 21,
    isBust: total > 21,
    isBlackjack: hand.length === 2 && total === 21,
  };
};
