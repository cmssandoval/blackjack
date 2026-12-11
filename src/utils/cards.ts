import type { Card, CardId, Rank, Suit } from '@/types/blackjack';

const SUIT_NAMES: Record<Suit, string> = {
  C: 'tréboles',
  D: 'diamantes',
  H: 'corazones',
  S: 'espadas',
};

const RANK_NAMES: Partial<Record<Rank, string>> = {
  A: 'As',
  J: 'Jota',
  Q: 'Reina',
  K: 'Rey',
};

/** Nombre accesible de una carta, en español. */
export const cardLabel = (card: Card): string =>
  `${RANK_NAMES[card.rank] ?? card.rank} de ${SUIT_NAMES[card.suit]}`;

/** URL del asset de una carta; usa el mismo formato que el juego legado. */
export const cardImageSrc = (id: CardId): string =>
  `${import.meta.env.BASE_URL}cartas/${id}.png`;

export const CARD_BACK_SRC = `${import.meta.env.BASE_URL}cartas/red_back.png`;
