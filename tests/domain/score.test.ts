import { describe, expect, it } from 'vitest';
import { cardValue, isAce, isTenValueCard, scoreHand } from '@/utils/blackjack/score';
import { card, hand } from '../helpers/cards';

describe('cardValue', () => {
  it('returns nominal values for number cards', () => {
    expect(cardValue('2')).toBe(2);
    expect(cardValue('9')).toBe(9);
    expect(cardValue('10')).toBe(10);
  });

  it('returns 10 for face cards', () => {
    expect(cardValue('J')).toBe(10);
    expect(cardValue('Q')).toBe(10);
    expect(cardValue('K')).toBe(10);
  });

  it('starts the ace at 11', () => {
    expect(cardValue('A')).toBe(11);
  });
});

describe('isAce / isTenValueCard', () => {
  it('detects aces', () => {
    expect(isAce(card('A'))).toBe(true);
    expect(isAce(card('K'))).toBe(false);
  });

  it('detects ten-value ranks', () => {
    const tenValueRanks = ['10', 'J', 'Q', 'K'] as const;

    for (const rank of tenValueRanks) {
      expect(isTenValueCard(rank)).toBe(true);
    }

    expect(isTenValueCard('9')).toBe(false);
    expect(isTenValueCard('A')).toBe(false);
  });
});

describe('scoreHand', () => {
  it('scores an empty hand as zero', () => {
    expect(scoreHand([])).toEqual({
      total: 0,
      isSoft: false,
      isBust: false,
      isBlackjack: false,
    });
  });

  it('adds number and face cards', () => {
    expect(scoreHand(hand('2', '5')).total).toBe(7);
    expect(scoreHand(hand('J', 'Q', 'K')).total).toBe(30);
  });

  it('counts a lone ace as 11', () => {
    const score = scoreHand(hand('A'));

    expect(score.total).toBe(11);
    expect(score.isSoft).toBe(true);
  });

  it('detects a natural blackjack with two cards', () => {
    const score = scoreHand(hand('A', 'K'));

    expect(score).toEqual({
      total: 21,
      isSoft: true,
      isBust: false,
      isBlackjack: true,
    });
  });

  it('downgrades an ace to avoid busting', () => {
    const score = scoreHand(hand('A', '6', '10'));

    expect(score.total).toBe(17);
    expect(score.isSoft).toBe(false);
    expect(score.isBust).toBe(false);
  });

  it('supports multiple aces', () => {
    expect(scoreHand(hand('A', 'A')).total).toBe(12);
    expect(scoreHand(hand('A', 'A')).isSoft).toBe(true);
    expect(scoreHand(hand('A', 'A', '9')).total).toBe(21);
    expect(scoreHand(hand('A', 'A', '9')).isSoft).toBe(true);
  });

  it('marks 21 with three cards as a hard 21, not a natural', () => {
    const score = scoreHand(hand('7', '7', '7'));

    expect(score.total).toBe(21);
    expect(score.isBlackjack).toBe(false);
  });

  it('marks a hand over 21 as bust', () => {
    const score = scoreHand(hand('K', 'Q', '5'));

    expect(score.total).toBe(25);
    expect(score.isBust).toBe(true);
    expect(score.isSoft).toBe(false);
    expect(score.isBlackjack).toBe(false);
  });

  it('treats a multi-card 21 with a downgraded ace as hard', () => {
    const score = scoreHand(hand('10', '10', 'A'));

    expect(score.total).toBe(21);
    expect(score.isSoft).toBe(false);
    expect(score.isBlackjack).toBe(false);
  });
});
