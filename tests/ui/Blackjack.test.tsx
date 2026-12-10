import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { GameContextValue } from '@/contexts/GameContext';
import { GameContext } from '@/contexts/GameContext';
import type { GameState } from '@/types/blackjack';
import { scoreHand } from '@/utils/blackjack/score';
import { Blackjack } from '@/views/Blackjack';
import { card } from '../helpers/cards';

const idleState: GameState = {
  phase: 'idle',
  roundId: 0,
  deck: [],
  playerHand: [],
  dealerHand: [],
  dealerHoleRevealed: false,
  result: null,
};

const playerTurnState: GameState = {
  ...idleState,
  phase: 'player-turn',
  roundId: 1,
  playerHand: [card('10', 'S'), card('8', 'H')],
  dealerHand: [card('9', 'S'), card('7', 'C')],
};

const makeValue = (
  overrides: Partial<GameContextValue> = {},
): GameContextValue => {
  const state = overrides.state ?? idleState;

  return {
    state,
    playerScore: scoreHand(state.playerHand),
    dealerScore: scoreHand(
      state.dealerHoleRevealed ? state.dealerHand : state.dealerHand.slice(0, 1),
    ),
    startRound: vi.fn(),
    hit: vi.fn(),
    stand: vi.fn(),
    ...overrides,
  };
};

const renderGame = (value: GameContextValue) =>
  render(
    <GameContext value={value}>
      <Blackjack />
    </GameContext>,
  );

describe('Blackjack view', () => {
  it('starts idle with only Nuevo Juego enabled', () => {
    renderGame(makeValue());

    expect(
      screen.getByRole('heading', { name: /blackjack/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /nuevo juego/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /pedir carta/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /plantarse/i })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent(/pulsa nuevo juego/i);
    expect(screen.getAllByText(/sin cartas/i)).toHaveLength(2);
  });

  it('shows both hands and hides the dealer hole card on the player turn', () => {
    renderGame(makeValue({ state: playerTurnState }));

    expect(
      screen.getByRole('img', { name: '10 de espadas' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: '8 de corazones' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Carta oculta de la banca' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('img', { name: '7 de tréboles' }),
    ).not.toBeInTheDocument();

    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pedir carta/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /plantarse/i })).toBeEnabled();
    expect(screen.getByRole('status')).toHaveTextContent(/tu turno/i);
  });

  it('reveals the hole card once the dealer turn starts', () => {
    renderGame(
      makeValue({
        state: { ...playerTurnState, dealerHoleRevealed: true },
      }),
    );

    expect(
      screen.getByRole('img', { name: '7 de tréboles' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('img', { name: /carta oculta/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('16')).toBeInTheDocument();
  });

  it('shows the result and disables actions when the round is over', () => {
    renderGame(
      makeValue({
        state: {
          ...playerTurnState,
          phase: 'round-over',
          dealerHoleRevealed: true,
          result: { winner: 'player', reason: 'player-higher-total' },
        },
      }),
    );

    expect(screen.getByRole('status')).toHaveTextContent(/ganaste/i);
    expect(screen.getByRole('button', { name: /pedir carta/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /plantarse/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /nuevo juego/i })).toBeEnabled();
  });

  it('calls the game actions from the controls', () => {
    const value = makeValue({ state: playerTurnState });

    renderGame(value);

    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));
    fireEvent.click(screen.getByRole('button', { name: /pedir carta/i }));
    fireEvent.click(screen.getByRole('button', { name: /plantarse/i }));

    expect(value.startRound).toHaveBeenCalledOnce();
    expect(value.hit).toHaveBeenCalledOnce();
    expect(value.stand).toHaveBeenCalledOnce();
  });
});
