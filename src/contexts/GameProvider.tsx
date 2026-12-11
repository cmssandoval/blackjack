import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { GAME_RULES } from '@/config/gameRules';
import type { Stats } from '@/schemas/stats';
import { createShuffledDeck, ensureDeck } from '@/utils/blackjack/deck';
import type { RandomSource } from '@/utils/blackjack/deck';
import {
  createGameReducer,
  createInitialGameState,
} from '@/utils/blackjack/game';
import { dealerShouldHit } from '@/utils/blackjack/rules';
import { scoreHand } from '@/utils/blackjack/score';
import {
  loadStats,
  recordRound,
  resetStats as resetStoredStats,
  saveStats,
} from '@/utils/stats';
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
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const recordedRound = useRef<number | null>(null);

  const startRound = useCallback(() => {
    dispatch({ type: 'start-round', deck: createShuffledDeck(rng) });
  }, [rng]);

  const hit = useCallback(() => {
    dispatch({ type: 'hit', deck: ensureDeck(state.deck, rng) });
  }, [rng, state.deck]);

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
          ? { type: 'dealer-draw', deck: ensureDeck(state.deck, rng) }
          : { type: 'finish-round' },
      );
    }, dealerStepDelayMs);

    return () => window.clearTimeout(timer);
  }, [state.phase, state.dealerHand, state.deck, dealerStepDelayMs, rng]);

  useEffect(() => {
    const result = state.result;

    if (state.phase !== 'round-over' || result === null) {
      return;
    }

    if (recordedRound.current === state.roundId) {
      return;
    }

    recordedRound.current = state.roundId;

    const next = recordRound(stats, {
      result,
      playerScore: scoreHand(state.playerHand),
      dealerScore: scoreHand(state.dealerHand),
    });

    saveStats(next);
    setStats(next);
  }, [state.phase, state.result, state.roundId, state.playerHand, state.dealerHand, stats]);

  const resetStatistics = useCallback(() => {
    setStats(resetStoredStats());
  }, []);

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
      stats,
      startRound,
      hit,
      stand,
      resetStats: resetStatistics,
    }),
    [
      state,
      playerScore,
      dealerScore,
      stats,
      startRound,
      hit,
      stand,
      resetStatistics,
    ],
  );

  return <GameContext value={value}>{children}</GameContext>;
};
