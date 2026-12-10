import type { GameRules } from '@/config/gameRules';
import { GAME_RULES } from '@/config/gameRules';
import type { Card, GameAction, GameState } from '@/types/blackjack';
import { drawCard } from './deck';
import {
  dealerShouldHit,
  dealerShouldPeek,
  resolveRound,
  shouldAutoStand,
} from './rules';
import { scoreHand } from './score';

export const createInitialGameState = (): GameState => ({
  phase: 'idle',
  roundId: 0,
  deck: [],
  playerHand: [],
  dealerHand: [],
  dealerHoleRevealed: false,
  result: null,
});

interface DealResult {
  readonly deck: Card[];
  readonly playerHand: Card[];
  readonly dealerHand: Card[];
}

/** Reparte alternando: jugador, banca, jugador, banca (la última queda oculta). */
const dealInitialRound = (deck: readonly Card[]): DealResult => {
  const first = drawCard(deck);
  const second = drawCard(first.deck);
  const third = drawCard(second.deck);
  const fourth = drawCard(third.deck);

  return {
    deck: fourth.deck,
    playerHand: [first.card, third.card],
    dealerHand: [second.card, fourth.card],
  };
};

const startRound = (
  state: GameState,
  deck: readonly Card[],
  rules: GameRules,
): GameState => {
  if (deck.length < 4) {
    return state;
  }

  const dealt = dealInitialRound(deck);
  const player = scoreHand(dealt.playerHand);
  const dealer = scoreHand(dealt.dealerHand);
  const peek = dealerShouldPeek(dealt.dealerHand[0], rules);
  const endsImmediately =
    player.isBlackjack || (peek && dealer.isBlackjack);

  if (endsImmediately) {
    return {
      ...state,
      ...dealt,
      roundId: state.roundId + 1,
      phase: 'round-over',
      dealerHoleRevealed: true,
      result: resolveRound(dealt.playerHand, dealt.dealerHand),
    };
  }

  return {
    ...state,
    ...dealt,
    roundId: state.roundId + 1,
    phase: 'player-turn',
    dealerHoleRevealed: false,
    result: null,
  };
};

const hit = (state: GameState, rules: GameRules): GameState => {
  if (state.phase !== 'player-turn' || state.deck.length === 0) {
    return state;
  }

  const { card, deck } = drawCard(state.deck);
  const playerHand = [...state.playerHand, card];

  if (scoreHand(playerHand).isBust) {
    return {
      ...state,
      deck,
      playerHand,
      phase: 'round-over',
      dealerHoleRevealed: true,
      result: resolveRound(playerHand, state.dealerHand),
    };
  }

  if (shouldAutoStand(playerHand, rules)) {
    return {
      ...state,
      deck,
      playerHand,
      phase: 'dealer-turn',
      dealerHoleRevealed: true,
    };
  }

  return { ...state, deck, playerHand };
};

const stand = (state: GameState): GameState => {
  if (state.phase !== 'player-turn') {
    return state;
  }

  return { ...state, phase: 'dealer-turn', dealerHoleRevealed: true };
};

const dealerDraw = (state: GameState): GameState => {
  if (state.phase !== 'dealer-turn' || state.deck.length === 0) {
    return state;
  }

  const { card, deck } = drawCard(state.deck);
  const dealerHand = [...state.dealerHand, card];

  if (scoreHand(dealerHand).isBust) {
    return {
      ...state,
      deck,
      dealerHand,
      phase: 'round-over',
      result: resolveRound(state.playerHand, dealerHand),
    };
  }

  return { ...state, deck, dealerHand };
};

const finishRound = (state: GameState, rules: GameRules): GameState => {
  if (state.phase !== 'dealer-turn' || dealerShouldHit(state.dealerHand, rules)) {
    return state;
  }

  return {
    ...state,
    phase: 'round-over',
    dealerHoleRevealed: true,
    result: resolveRound(state.playerHand, state.dealerHand),
  };
};

/**
 * Crea un reducer puro con las reglas dadas. La aleatoriedad entra como parte
 * de `start-round`, así que el reducer no toca `Math.random` ni el DOM.
 */
export const createGameReducer =
  (rules: GameRules = GAME_RULES) =>
  (state: GameState, action: GameAction): GameState => {
    switch (action.type) {
      case 'start-round':
        return startRound(state, action.deck, rules);
      case 'hit':
        return hit(state, rules);
      case 'stand':
        return stand(state);
      case 'dealer-draw':
        return dealerDraw(state);
      case 'finish-round':
        return finishRound(state, rules);
    }
  };
