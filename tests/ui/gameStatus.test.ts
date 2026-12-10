import type { RoundReason } from '@/types/blackjack';
import { createInitialGameState } from '@/utils/blackjack/game';
import { getGameStatus } from '@/utils/gameStatus';
import { describe, expect, it } from 'vitest';

const state = createInitialGameState();

describe('getGameStatus', () => {
  it('describes the idle phase', () => {
    expect(getGameStatus(state)).toMatch(/nuevo juego/i);
  });

  it('describes the player and dealer turns', () => {
    expect(getGameStatus({ ...state, phase: 'player-turn' })).toMatch(/tu turno/i);
    expect(getGameStatus({ ...state, phase: 'dealer-turn' })).toMatch(/banca/i);
  });

  it('falls back when the round ended without a result', () => {
    expect(getGameStatus({ ...state, phase: 'round-over' })).toMatch(
      /ronda terminada/i,
    );
  });

  it.each<[RoundReason, RegExp]>([
    ['player-blackjack', /blackjack.*ganaste/i],
    ['dealer-blackjack', /banca.*blackjack.*perdiste/i],
    ['both-blackjack', /blackjack.*empate/i],
    ['player-bust', /pasaste.*perdiste/i],
    ['dealer-bust', /banca.*pasó.*ganaste/i],
    ['player-higher-total', /más alto.*ganaste/i],
    ['dealer-higher-total', /banca.*más alto.*perdiste/i],
    ['equal-total', /empate/i],
  ])('maps the %s result to a message', (reason, expected) => {
    const message = getGameStatus({
      ...state,
      phase: 'round-over',
      result: { winner: 'player', reason },
    });

    expect(message).toMatch(expected);
  });
});
