import type { DealerSoft17Rule } from '@/types/blackjack';

export interface GameRules {
  /** Política de la banca ante soft 17. */
  readonly dealerSoft17: DealerSoft17Rule;
  /** La banca revisa su carta oculta si la visible es As o valor 10. */
  readonly peekOnAceOrTen: boolean;
  /** El jugador se planta automáticamente al llegar a 21. */
  readonly autoStandOn21: boolean;
}

/**
 * Reglas de la v2.0.0. El cambio S17/H17 se hace solo a nivel de código;
 * no se expone como ajuste de interfaz.
 */
export const GAME_RULES = {
  dealerSoft17: 'S17',
  peekOnAceOrTen: true,
  autoStandOn21: true,
} as const satisfies GameRules;
