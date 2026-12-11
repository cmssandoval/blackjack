import type { GameState, RoundReason } from '@/types/blackjack';

const RESULT_MESSAGES: Record<RoundReason, string> = {
  'player-blackjack': '¡Blackjack! Ganaste la ronda.',
  'dealer-blackjack': 'La banca tiene blackjack. Perdiste la ronda.',
  'both-blackjack': 'Blackjack de ambos. Empate.',
  'player-bust': 'Te pasaste de 21. Perdiste la ronda.',
  'dealer-bust': 'La banca se pasó de 21. Ganaste la ronda.',
  'player-higher-total': 'Tienes el puntaje más alto. Ganaste la ronda.',
  'dealer-higher-total': 'La banca tiene el puntaje más alto. Perdiste la ronda.',
  'equal-total': 'Mismos puntos. Empate.',
};

/** Mensaje de estado de la ronda para la interfaz. */
export const getGameStatus = (state: GameState): string => {
  switch (state.phase) {
    case 'idle':
      return 'Pulsa Nuevo Juego para repartir.';
    case 'player-turn':
      return 'Tu turno: pide carta o plántate.';
    case 'dealer-turn':
      return 'Turno de la banca…';
    case 'round-over':
      return state.result
        ? RESULT_MESSAGES[state.result.reason]
        : 'Ronda terminada.';
  }
};
