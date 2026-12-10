import { describe, expect, it } from 'vitest';
import {
  createDeck,
  createShuffledDeck,
  drawCard,
  ensureDeck,
  RANKS,
  shuffleDeck,
  SUITS,
} from '@/utils/blackjack/deck';
import { createSeededRandom } from '../helpers/cards';

describe('createDeck', () => {
  it('creates the 52 canonical cards', () => {
    const deck = createDeck();

    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((card) => card.id)).size).toBe(52);
    expect(deck).toHaveLength(SUITS.length * RANKS.length);
  });

  it('uses the asset naming convention for ids', () => {
    const deck = createDeck();
    const ids = deck.map((card) => card.id);

    expect(ids).toContain('AS');
    expect(ids).toContain('10H');
    expect(ids).toContain('KD');
  });

  it('contains every suit and rank exactly four and thirteen times', () => {
    const deck = createDeck();

    for (const suit of SUITS) {
      expect(deck.filter((card) => card.suit === suit)).toHaveLength(RANKS.length);
    }

    for (const rank of RANKS) {
      expect(deck.filter((card) => card.rank === rank)).toHaveLength(SUITS.length);
    }
  });
});

describe('shuffleDeck', () => {
  it('returns a permutation with the same 52 cards', () => {
    const deck = createDeck();
    const shuffled = shuffleDeck(deck, createSeededRandom(42));

    expect(shuffled).toHaveLength(deck.length);
    expect([...shuffled].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
      [...deck].sort((a, b) => a.id.localeCompare(b.id)),
    );
  });

  it('does not mutate the source deck', () => {
    const deck = createDeck();
    const snapshot = structuredClone(deck);

    const shuffled = shuffleDeck(deck, createSeededRandom(7));

    expect(deck).toEqual(snapshot);
    expect(shuffled).not.toBe(deck);
  });

  it('is deterministic for the same seed', () => {
    const deck = createDeck();

    const first = shuffleDeck(deck, createSeededRandom(123));
    const second = shuffleDeck(deck, createSeededRandom(123));

    expect(first).toEqual(second);
  });

  it('produces a different order for a different seed', () => {
    const deck = createDeck();

    const first = shuffleDeck(deck, createSeededRandom(1));
    const second = shuffleDeck(deck, createSeededRandom(2));

    expect(first).not.toEqual(second);
  });
});

describe('createShuffledDeck', () => {
  it('returns 52 cards in a shuffled order', () => {
    const deck = createDeck();
    const shuffled = createShuffledDeck(createSeededRandom(99));

    expect(shuffled).toHaveLength(52);
    expect(shuffled).not.toEqual(deck);
  });
});

describe('drawCard', () => {
  it('takes the first card and leaves the rest', () => {
    const deck = createDeck();
    const [expectedFirst] = deck;

    const { card, deck: rest } = drawCard(deck);

    expect(card).toEqual(expectedFirst);
    expect(rest).toHaveLength(51);
    expect(rest[0]).toEqual(deck[1]);
  });

  it('does not mutate the source deck', () => {
    const deck = createDeck();
    const snapshot = structuredClone(deck);

    drawCard(deck);

    expect(deck).toEqual(snapshot);
  });

  it('throws when the deck is empty', () => {
    expect(() => drawCard([])).toThrow(/empty deck/i);
  });
});

describe('ensureDeck', () => {
  it('returns a copy of a non-empty deck', () => {
    const deck = createDeck();
    const ensured = ensureDeck(deck);

    expect(ensured).not.toBe(deck);
    expect(ensured).toEqual(deck);
  });

  it('creates a fresh shuffled deck when empty', () => {
    const ensured = ensureDeck([], createSeededRandom(5));
    const expected = createShuffledDeck(createSeededRandom(5));

    expect(ensured).toHaveLength(52);
    expect(ensured).toEqual(expected);
  });
});
