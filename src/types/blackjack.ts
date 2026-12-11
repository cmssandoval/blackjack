/** Palo de la baraja francesa. */
export type Suit = 'C' | 'D' | 'H' | 'S';

/** Rango de una carta. */
export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

/**
 * Identificador estable de carta, igual al nombre del asset sin extensión.
 * Ejemplo: `AS` (as de espadas), `10H` (diez de corazones).
 */
export type CardId = `${Rank}${Suit}`;

export interface Card {
  readonly id: CardId;
  readonly rank: Rank;
  readonly suit: Suit;
}

export interface HandScore {
  readonly total: number;
  readonly isSoft: boolean;
  readonly isBust: boolean;
  readonly isBlackjack: boolean;
}

/** Política de la banca ante un soft 17. */
export type DealerSoft17Rule = 'S17' | 'H17';

/** Ganador de una ronda. */
export type RoundWinner = 'player' | 'dealer' | 'push';

/** Motivo del resultado de la ronda. */
export type RoundReason =
  | 'player-blackjack'
  | 'dealer-blackjack'
  | 'both-blackjack'
  | 'player-bust'
  | 'dealer-bust'
  | 'player-higher-total'
  | 'dealer-higher-total'
  | 'equal-total';

export interface RoundResult {
  readonly winner: RoundWinner;
  readonly reason: RoundReason;
}

/** Fase actual de la partida. */
export type GamePhase = 'idle' | 'player-turn' | 'dealer-turn' | 'round-over';

export interface GameState {
  readonly phase: GamePhase;
  /** Número de ronda; se incrementa al repartir. */
  readonly roundId: number;
  readonly deck: readonly Card[];
  readonly playerHand: readonly Card[];
  readonly dealerHand: readonly Card[];
  /** La carta oculta de la banca se muestra al terminar el turno del jugador. */
  readonly dealerHoleRevealed: boolean;
  readonly result: RoundResult | null;
}

export type GameAction =
  | { readonly type: 'start-round'; readonly deck: readonly Card[] }
  | { readonly type: 'hit'; readonly deck?: readonly Card[] }
  | { readonly type: 'stand' }
  | { readonly type: 'dealer-draw'; readonly deck?: readonly Card[] }
  | { readonly type: 'finish-round' };
