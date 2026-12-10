import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import type { GameContextValue } from '@/contexts/GameContext';
import { GameContext } from '@/contexts/GameContext';
import { EMPTY_STATS } from '@/schemas/stats';
import type { GameState } from '@/types/blackjack';
import { scoreHand } from '@/utils/blackjack/score';

export const idleGameState: GameState = {
  phase: 'idle',
  roundId: 0,
  deck: [],
  playerHand: [],
  dealerHand: [],
  dealerHoleRevealed: false,
  result: null,
};

/** Crea un valor de contexto completo para probar componentes aislados. */
export const makeGameValue = (
  overrides: Partial<GameContextValue> = {},
): GameContextValue => {
  const state = overrides.state ?? idleGameState;

  return {
    state,
    playerScore: scoreHand(state.playerHand),
    dealerScore: scoreHand(
      state.dealerHoleRevealed
        ? state.dealerHand
        : state.dealerHand.slice(0, 1),
    ),
    stats: EMPTY_STATS,
    startRound: vi.fn(),
    hit: vi.fn(),
    stand: vi.fn(),
    resetStats: vi.fn(),
    ...overrides,
  };
};

export const renderWithGame = (
  ui: ReactNode,
  value: GameContextValue = makeGameValue(),
) => render(<GameContext value={value}>{ui}</GameContext>);
