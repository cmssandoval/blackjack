import { describe, expect, it } from 'vitest';
import type { GameRules } from '@/config/gameRules';
import { GAME_RULES } from '@/config/gameRules';
import type { Card, GameState } from '@/types/blackjack';
import {
  createGameReducer,
  createInitialGameState,
} from '@/utils/blackjack/game';
import { dealerShouldHit } from '@/utils/blackjack/rules';
import { card, deckStartingWith } from '../helpers/cards';

const reducer = createGameReducer();
const noPeekRules: GameRules = { ...GAME_RULES, peekOnAceOrTen: false };
const noPeekReducer = createGameReducer(noPeekRules);

const startWith = (deck: Card[], usePeek = true): GameState =>
  (usePeek ? reducer : noPeekReducer)(createInitialGameState(), {
    type: 'start-round',
    deck,
  });

describe('createInitialGameState', () => {
  it('starts idle and empty', () => {
    expect(createInitialGameState()).toEqual({
      phase: 'idle',
      roundId: 0,
      deck: [],
      playerHand: [],
      dealerHand: [],
      dealerHoleRevealed: false,
      result: null,
    });
  });
});

describe('start-round', () => {
  it('deals alternately and hides the dealer hole card', () => {
    const deck = deckStartingWith(
      card('10'),
      card('9'),
      card('6'),
      card('7'),
      card('5'),
    );

    const state = startWith(deck);

    expect(state.phase).toBe('player-turn');
    expect(state.roundId).toBe(1);
    expect(state.playerHand.map((item) => item.id)).toEqual(['10S', '6S']);
    expect(state.dealerHand.map((item) => item.id)).toEqual(['9S', '7S']);
    expect(state.dealerHoleRevealed).toBe(false);
    expect(state.result).toBeNull();
    expect(state.deck[0].id).toBe('5S');
  });

  it('ends the round on a player natural', () => {
    const state = startWith(
      deckStartingWith(card('A'), card('9'), card('K'), card('7')),
    );

    expect(state.phase).toBe('round-over');
    expect(state.dealerHoleRevealed).toBe(true);
    expect(state.result).toEqual({
      winner: 'player',
      reason: 'player-blackjack',
    });
  });

  it('ends the round on a dealer natural when peeking', () => {
    const state = startWith(
      deckStartingWith(card('9'), card('A'), card('7'), card('K')),
    );

    expect(state.phase).toBe('round-over');
    expect(state.dealerHoleRevealed).toBe(true);
    expect(state.result).toEqual({
      winner: 'dealer',
      reason: 'dealer-blackjack',
    });
  });

  it('pushes when both have naturals', () => {
    const state = startWith(
      deckStartingWith(
        card('A', 'S'),
        card('A', 'H'),
        card('K', 'S'),
        card('K', 'H'),
      ),
    );

    expect(state.phase).toBe('round-over');
    expect(state.result).toEqual({
      winner: 'push',
      reason: 'both-blackjack',
    });
  });

  it('lets the player act when peek is disabled and the dealer has a natural', () => {
    const deck = deckStartingWith(card('9'), card('A'), card('7'), card('K'));
    const state = startWith(deck, false);

    expect(state.phase).toBe('player-turn');
    expect(state.dealerHoleRevealed).toBe(false);

    const afterStand = noPeekReducer(state, { type: 'stand' });
    expect(afterStand.phase).toBe('dealer-turn');
    expect(afterStand.dealerHoleRevealed).toBe(true);

    const finished = noPeekReducer(afterStand, { type: 'finish-round' });
    expect(finished.phase).toBe('round-over');
    expect(finished.result).toEqual({
      winner: 'dealer',
      reason: 'dealer-blackjack',
    });
  });

  it('ignores a deck without enough cards', () => {
    const initial = createInitialGameState();

    expect(
      reducer(initial, { type: 'start-round', deck: [card('A')] }),
    ).toBe(initial);
  });

  it('starts a clean round after a finished one', () => {
    const natural = startWith(
      deckStartingWith(card('A'), card('9'), card('K'), card('7')),
    );

    const next = reducer(natural, {
      type: 'start-round',
      deck: deckStartingWith(
        card('10'),
        card('9'),
        card('6'),
        card('7'),
        card('2'),
      ),
    });

    expect(next.roundId).toBe(2);
    expect(next.phase).toBe('player-turn');
    expect(next.result).toBeNull();
    expect(next.dealerHoleRevealed).toBe(false);
    expect(next.playerHand.map((item) => item.id)).toEqual(['10S', '6S']);
  });
});

describe('hit', () => {
  it('recycles an empty deck before drawing a player card', () => {
    const state: GameState = {
      ...createInitialGameState(),
      phase: 'player-turn',
      roundId: 1,
      playerHand: [card('10'), card('6')],
      dealerHand: [card('9'), card('7')],
      deck: [],
    };

    const recycledDeck = deckStartingWith(card('4'));
    const next = reducer(state, { type: 'hit', deck: recycledDeck });

    expect(next.phase).toBe('player-turn');
    expect(next.playerHand.map((item) => item.id)).toEqual([
      '10S',
      '6S',
      '4S',
    ]);
    expect(next.deck).toHaveLength(recycledDeck.length - 1);
  });

  it('adds a card and stays on the player turn below 21', () => {
    let state = startWith(
      deckStartingWith(
        card('10'),
        card('9'),
        card('6'),
        card('7'),
        card('2'),
      ),
    );

    state = reducer(state, { type: 'hit' });

    expect(state.phase).toBe('player-turn');
    expect(state.playerHand.map((item) => item.id)).toEqual([
      '10S',
      '6S',
      '2S',
    ]);
  });

  it('auto-stands at 21 and reveals the hole card', () => {
    let state = startWith(
      deckStartingWith(
        card('10'),
        card('9'),
        card('6'),
        card('7'),
        card('5'),
      ),
    );

    state = reducer(state, { type: 'hit' });

    expect(state.phase).toBe('dealer-turn');
    expect(state.dealerHoleRevealed).toBe(true);
    expect(state.result).toBeNull();
  });

  it('ends the round when the player busts', () => {
    let state = startWith(
      deckStartingWith(
        card('10'),
        card('9'),
        card('6'),
        card('7'),
        card('K'),
      ),
    );

    state = reducer(state, { type: 'hit' });

    expect(state.phase).toBe('round-over');
    expect(state.dealerHoleRevealed).toBe(true);
    expect(state.result).toEqual({ winner: 'dealer', reason: 'player-bust' });
  });

  it('is ignored outside the player turn', () => {
    const initial = createInitialGameState();

    expect(reducer(initial, { type: 'hit' })).toBe(initial);
  });
});

describe('stand', () => {
  it('starts the dealer turn and reveals the hole card', () => {
    const state = startWith(
      deckStartingWith(card('10'), card('9'), card('6'), card('7')),
    );

    const afterStand = reducer(state, { type: 'stand' });

    expect(afterStand.phase).toBe('dealer-turn');
    expect(afterStand.dealerHoleRevealed).toBe(true);
    expect(afterStand.result).toBeNull();
  });

  it('is ignored outside the player turn', () => {
    const initial = createInitialGameState();

    expect(reducer(initial, { type: 'stand' })).toBe(initial);
  });
});

describe('dealer-draw', () => {
  it('recycles an empty deck before drawing a dealer card', () => {
    const state: GameState = {
      ...createInitialGameState(),
      phase: 'dealer-turn',
      roundId: 1,
      playerHand: [card('10'), card('8')],
      dealerHand: [card('9'), card('7')],
      deck: [],
    };

    const recycledDeck = deckStartingWith(card('2'));
    const next = reducer(state, {
      type: 'dealer-draw',
      deck: recycledDeck,
    });

    expect(next.phase).toBe('dealer-turn');
    expect(next.dealerHand.map((item) => item.id)).toEqual([
      '9S',
      '7S',
      '2S',
    ]);
    expect(next.deck).toHaveLength(recycledDeck.length - 1);
  });

  it('adds a card during the dealer turn', () => {
    let state = startWith(
      deckStartingWith(
        card('10'),
        card('9'),
        card('6'),
        card('7'),
        card('2'),
      ),
    );

    state = reducer(state, { type: 'stand' });
    state = reducer(state, { type: 'dealer-draw' });

    expect(state.dealerHand.map((item) => item.id)).toEqual([
      '9S',
      '7S',
      '2S',
    ]);
    expect(state.phase).toBe('dealer-turn');
  });

  it('ends the round immediately when the dealer busts', () => {
    let state = startWith(
      deckStartingWith(
        card('10', 'S'),
        card('10', 'H'),
        card('6', 'S'),
        card('6', 'H'),
        card('K', 'C'),
      ),
    );

    state = reducer(state, { type: 'stand' });
    state = reducer(state, { type: 'dealer-draw' });

    expect(state.phase).toBe('round-over');
    expect(state.dealerHoleRevealed).toBe(true);
    expect(state.result).toEqual({ winner: 'player', reason: 'dealer-bust' });
  });

  it('is ignored outside the dealer turn', () => {
    const state = startWith(
      deckStartingWith(card('10'), card('9'), card('6'), card('7')),
    );

    expect(reducer(state, { type: 'dealer-draw' })).toBe(state);
  });
});

describe('finish-round', () => {
  it('resolves a standard round', () => {
    let state = startWith(
      deckStartingWith(
        card('10'),
        card('9'),
        card('6'),
        card('7'),
        card('2'),
      ),
    );

    state = reducer(state, { type: 'stand' });
    state = reducer(state, { type: 'dealer-draw' });
    state = reducer(state, { type: 'finish-round' });

    expect(state.phase).toBe('round-over');
    expect(state.result).toEqual({
      winner: 'dealer',
      reason: 'dealer-higher-total',
    });
  });

  it('is ignored before the dealer turn', () => {
    const state = startWith(
      deckStartingWith(card('10'), card('9'), card('6'), card('7')),
    );

    expect(reducer(state, { type: 'finish-round' })).toBe(state);
  });
});

describe('full round simulation', () => {
  it('plays the dealer policy until the round ends without DOM', () => {
    let state = startWith(
      deckStartingWith(
        card('10'),
        card('9'),
        card('6'),
        card('7'),
        card('5'),
      ),
    );

    state = reducer(state, { type: 'stand' });

    let guard = 0;

    while (dealerShouldHit(state.dealerHand, GAME_RULES) && guard < 10) {
      state = reducer(state, { type: 'dealer-draw' });
      guard += 1;
    }

    state = reducer(state, { type: 'finish-round' });

    expect(state.phase).toBe('round-over');
    expect(state.result).toEqual({
      winner: 'dealer',
      reason: 'dealer-higher-total',
    });
    expect(state.dealerHand.map((item) => item.id)).toEqual([
      '9S',
      '7S',
      '5S',
    ]);
  });
});
