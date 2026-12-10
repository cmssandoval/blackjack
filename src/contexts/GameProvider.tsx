import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import { GAME_RULES } from '@/config/gameRules';
import { createShuffledDeck } from '@/utils/blackjack/deck';
import type { RandomSource } from '@/utils/blackjack/deck';
import {
  createGameReducer,
  createInitialGameState,
} from '@/utils/blackjack/game';
import { dealerShouldHit } from '@/utils/blackjack/rules';
import { scoreHand } from '@/utils/blackjack/score';
import { GameContext } from './GameContext';

const DEALER_STEP_DELAY_MS = 700;

const gameReducer = createGameReducer(GAME_RULES);

interface GameProviderProps {
  readonly children: ReactNode;
  /** Fuente de aleatoriedad inyectable; por defecto `Math.random`. */
  readonly rng?: RandomSource;
  /** Retardo entre pasos del turno de la banca en milisegundos. */
  readonly dealerStepDelayMs?: number;
}

export const GameProvider = ({
  children,
  rng = Math.random,
  dealerStepDelayMs = DEALER_STEP_DELAY_MS,
}: GameProviderProps) => {
  const [state, dispatch] = useReducer(gameReducer, createInitialGameState());

  const startRound = useCallback(() => {
    dispatch({ type: 'start-round', deck: createShuffledDeck(rng) });
  }, [rng]);

  const hit = useCallback(() => {
    dispatch({ type: 'hit' });
  }, []);

  const stand = useCallback(() => {
    dispatch({ type: 'stand' });
  }, []);

  useEffect(() => {
    if (state.phase !== 'dealer-turn') {
      return;
    }

    const timer = window.setTimeout(() => {
      dispatch(
        dealerShouldHit(state.dealerHand, GAME_RULES)
          ? { type: 'dealer-draw' }
          : { type: 'finish-round' },
      );
    }, dealerStepDelayMs);

    return () => window.clearTimeout(timer);
  }, [state.phase, state.dealerHand, dealerStepDelayMs]);

  const playerScore = useMemo(
    () => scoreHand(state.playerHand),
    [state.playerHand],
  );

  const dealerScore = useMemo(
    () =>
      scoreHand(
        state.dealerHoleRevealed
          ? state.dealerHand
          : state.dealerHand.slice(0, 1),
      ),
    [state.dealerHand, state.dealerHoleRevealed],
  );

  const value = useMemo(
    () => ({
      state,
      playerScore,
      dealerScore,
      startRound,
      hit,
      stand,
    }),
    [state, playerScore, dealerScore, startRound, hit, stand],
  );

  return <GameContext value={value}>{children}</GameContext>;
};
