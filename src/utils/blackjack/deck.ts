import type { Card, CardId, Rank, Suit } from '@/types/blackjack';

/** Fuente de aleatoriedad inyectable para barajar de forma determinista en tests. */
export type RandomSource = () => number;

export const SUITS: readonly Suit[] = ['C', 'D', 'H', 'S'];

export const RANKS: readonly Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
];

const buildCard = (rank: Rank, suit: Suit): Card => ({
  id: `${rank}${suit}` as CardId,
  rank,
  suit,
});

/** Crea las 52 cartas canónicas, sin barajar. */
export const createDeck = (): Card[] =>
  SUITS.flatMap((suit) => RANKS.map((rank) => buildCard(rank, suit)));

/**
 * Baraja una copia del mazo con Fisher-Yates (inmutable).
 * `rng` debe devolver un número en `[0, 1)`.
 */
export const shuffleDeck = (
  deck: readonly Card[],
  rng: RandomSource = Math.random,
): Card[] => {
  const shuffled = [...deck];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(rng() * (index + 1));
    const current = shuffled[index];

    shuffled[index] = shuffled[target];
    shuffled[target] = current;
  }

  return shuffled;
};

/** Crea y baraja un mazo nuevo de 52 cartas. */
export const createShuffledDeck = (rng: RandomSource = Math.random): Card[] =>
  shuffleDeck(createDeck(), rng);

export interface DrawResult {
  readonly card: Card;
  readonly deck: Card[];
}

/**
 * Extrae la primera carta del mazo sin mutar el arreglo original.
 * Lanza un error si el mazo está vacío; usar `ensureDeck` para reciclar.
 */
export const drawCard = (deck: readonly Card[]): DrawResult => {
  if (deck.length === 0) {
    throw new Error('Cannot draw from an empty deck');
  }

  const [card, ...rest] = deck;

  return { card, deck: rest };
};

/**
 * Devuelve una copia del mazo o, si está vacío, un mazo nuevo barajado.
 * Se usa para garantizar que siempre haya cartas durante una ronda.
 */
export const ensureDeck = (
  deck: readonly Card[],
  rng: RandomSource = Math.random,
): Card[] => (deck.length > 0 ? [...deck] : createShuffledDeck(rng));
