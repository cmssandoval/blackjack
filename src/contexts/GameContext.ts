import { createContext, useContext } from 'react';
import type { Stats } from '@/schemas/stats';
import type { GameState, HandScore } from '@/types/blackjack';

export interface GameContextValue {
  readonly state: GameState;
  readonly playerScore: HandScore;
  /** Puntaje de las cartas visibles de la banca hasta que se revela la oculta. */
  readonly dealerScore: HandScore;
  readonly stats: Stats;
  readonly startRound: () => void;
  readonly hit: () => void;
  readonly stand: () => void;
  readonly resetStats: () => void;
}

export const GameContext = createContext<GameContextValue | null>(null);

export const useGame = (): GameContextValue => {
  const context = useContext(GameContext);

  if (context === null) {
    throw new Error('useGame must be used within a GameProvider');
  }

  return context;
};
