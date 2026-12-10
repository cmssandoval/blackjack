import type { GameRules } from '@/config/gameRules';
import type { Card, RoundResult } from '@/types/blackjack';
import { isTenValueCard, scoreHand } from './score';

/**
 * La banca pide hasta llegar a 17. Con S17 se planta en soft 17;
 * con H17 pide en soft 17.
 */
export const dealerShouldHit = (
  hand: readonly Card[],
  rules: GameRules,
): boolean => {
  const { total, isSoft, isBust } = scoreHand(hand);

  if (isBust) {
    return false;
  }

  if (total < 17) {
    return true;
  }

  return total === 17 && isSoft && rules.dealerSoft17 === 'H17';
};

/** Hay peek cuando la carta visible de la banca es As o valor 10. */
export const dealerShouldPeek = (upcard: Card, rules: GameRules): boolean =>
  rules.peekOnAceOrTen &&
  (upcard.rank === 'A' || isTenValueCard(upcard.rank));

/** El jugador se planta automáticamente al llegar a 21 si está configurado. */
export const shouldAutoStand = (
  hand: readonly Card[],
  rules: GameRules,
): boolean => rules.autoStandOn21 && scoreHand(hand).total === 21;

/**
 * Resuelve la ronda a partir de las manos finales. Los naturales se evalúan
 * antes que los bustos y la comparación de totales.
 */
export const resolveRound = (
  playerHand: readonly Card[],
  dealerHand: readonly Card[],
): RoundResult => {
  const player = scoreHand(playerHand);
  const dealer = scoreHand(dealerHand);

  if (player.isBlackjack && dealer.isBlackjack) {
    return { winner: 'push', reason: 'both-blackjack' };
  }

  if (player.isBlackjack) {
    return { winner: 'player', reason: 'player-blackjack' };
  }

  if (dealer.isBlackjack) {
    return { winner: 'dealer', reason: 'dealer-blackjack' };
  }

  if (player.isBust) {
    return { winner: 'dealer', reason: 'player-bust' };
  }

  if (dealer.isBust) {
    return { winner: 'player', reason: 'dealer-bust' };
  }

  if (player.total > dealer.total) {
    return { winner: 'player', reason: 'player-higher-total' };
  }

  if (dealer.total > player.total) {
    return { winner: 'dealer', reason: 'dealer-higher-total' };
  }

  return { winner: 'push', reason: 'equal-total' };
};
