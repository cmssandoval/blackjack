import { describe, expect, it } from 'vitest';
import type { GameRules } from '@/config/gameRules';
import { GAME_RULES } from '@/config/gameRules';
import {
  dealerShouldHit,
  dealerShouldPeek,
  resolveRound,
  shouldAutoStand,
} from '@/utils/blackjack/rules';
import { card, hand } from '../helpers/cards';

const h17Rules: GameRules = { ...GAME_RULES, dealerSoft17: 'H17' };

describe('game rules config', () => {
  it('uses S17, peek and auto-stand by default', () => {
    expect(GAME_RULES).toEqual({
      dealerSoft17: 'S17',
      peekOnAceOrTen: true,
      autoStandOn21: true,
    });
  });
});

describe('dealerShouldHit', () => {
  it('hits below 17', () => {
    expect(dealerShouldHit(hand('10', '6'), GAME_RULES)).toBe(true);
  });

  it('stands on hard 17', () => {
    expect(dealerShouldHit(hand('10', '7'), GAME_RULES)).toBe(false);
    expect(dealerShouldHit(hand('10', '7'), h17Rules)).toBe(false);
  });

  it('stands on soft 17 with S17', () => {
    expect(dealerShouldHit(hand('A', '6'), GAME_RULES)).toBe(false);
  });

  it('hits on soft 17 with H17', () => {
    expect(dealerShouldHit(hand('A', '6'), h17Rules)).toBe(true);
  });

  it('stands on 17 or more', () => {
    expect(dealerShouldHit(hand('10', '8'), GAME_RULES)).toBe(false);
    expect(dealerShouldHit(hand('A', '9'), GAME_RULES)).toBe(false);
  });

  it('does not hit a busted hand', () => {
    expect(dealerShouldHit(hand('K', 'Q', '5'), GAME_RULES)).toBe(false);
  });
});

describe('dealerShouldPeek', () => {
  it('peeks on an ace upcard', () => {
    expect(dealerShouldPeek(card('A'), GAME_RULES)).toBe(true);
  });

  it('peeks on any ten-value upcard', () => {
    for (const rank of ['10', 'J', 'Q', 'K'] as const) {
      expect(dealerShouldPeek(card(rank), GAME_RULES)).toBe(true);
    }
  });

  it('does not peek on other upcards', () => {
    expect(dealerShouldPeek(card('9'), GAME_RULES)).toBe(false);
  });

  it('respects a disabled peek rule', () => {
    const noPeekRules: GameRules = { ...GAME_RULES, peekOnAceOrTen: false };

    expect(dealerShouldPeek(card('A'), noPeekRules)).toBe(false);
  });
});

describe('shouldAutoStand', () => {
  it('stands at 21', () => {
    expect(shouldAutoStand(hand('10', 'A'), GAME_RULES)).toBe(true);
  });

  it('does not stand below 21', () => {
    expect(shouldAutoStand(hand('10', '9'), GAME_RULES)).toBe(false);
  });

  it('respects a disabled auto-stand rule', () => {
    const manualRules: GameRules = { ...GAME_RULES, autoStandOn21: false };

    expect(shouldAutoStand(hand('10', 'A'), manualRules)).toBe(false);
  });
});

describe('resolveRound', () => {
  it('player natural beats a non-natural dealer', () => {
    expect(resolveRound(hand('A', 'K'), hand('10', '9'))).toEqual({
      winner: 'player',
      reason: 'player-blackjack',
    });
  });

  it('two naturals push', () => {
    expect(resolveRound(hand('A', 'Q'), hand('A', 'J'))).toEqual({
      winner: 'push',
      reason: 'both-blackjack',
    });
  });

  it('dealer natural beats a non-natural player', () => {
    expect(resolveRound(hand('10', '9'), hand('A', 'Q'))).toEqual({
      winner: 'dealer',
      reason: 'dealer-blackjack',
    });
  });

  it('player bust loses even if the dealer would bust later', () => {
    expect(resolveRound(hand('K', 'Q', '5'), hand('10', '8'))).toEqual({
      winner: 'dealer',
      reason: 'player-bust',
    });
  });

  it('dealer bust wins for the player', () => {
    expect(resolveRound(hand('10', '8'), hand('K', 'Q', '5'))).toEqual({
      winner: 'player',
      reason: 'dealer-bust',
    });
  });

  it('compares totals when nobody busts', () => {
    expect(resolveRound(hand('10', '9'), hand('10', '8'))).toEqual({
      winner: 'player',
      reason: 'player-higher-total',
    });

    expect(resolveRound(hand('10', '8'), hand('10', '9'))).toEqual({
      winner: 'dealer',
      reason: 'dealer-higher-total',
    });
  });

  it('equal totals push', () => {
    expect(resolveRound(hand('10', '9'), hand('J', '9'))).toEqual({
      winner: 'push',
      reason: 'equal-total',
    });
  });

  it('non-natural 21 against 21 pushes', () => {
    expect(resolveRound(hand('7', '7', '7'), hand('6', '7', '8'))).toEqual({
      winner: 'push',
      reason: 'equal-total',
    });
  });
});
