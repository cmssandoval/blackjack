import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { GameContextValue } from '@/contexts/GameContext';
import { GameContext } from '@/contexts/GameContext';
import type { GameState } from '@/types/blackjack';
import { Blackjack } from '@/views/Blackjack';
import { card } from '../helpers/cards';
import {
  idleGameState,
  makeGameValue,
  renderWithGame,
} from '../helpers/gameContext';

const playerTurnState: GameState = {
  ...idleGameState,
  phase: 'player-turn',
  roundId: 1,
  playerHand: [card('10', 'S'), card('8', 'H')],
  dealerHand: [card('9', 'S'), card('7', 'C')],
};

const renderGame = (value: GameContextValue) =>
  renderWithGame(<Blackjack />, value);

describe('Blackjack view', () => {
  it('starts idle with only Nuevo Juego enabled', () => {
    renderGame(makeGameValue());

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
    renderGame(makeGameValue({ state: playerTurnState }));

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

  it('renders the stats reset dialog in a body-level portal', () => {
    const value = makeGameValue();

    renderGame(value);
    fireEvent.click(
      screen.getByRole('button', { name: /reiniciar estadísticas/i }),
    );

    const dialog = screen.getByRole('dialog', {
      name: /reiniciar estadísticas/i,
    });
    const confirmation = screen.getByRole('textbox', {
      name: /escribe reiniciar para confirmar/i,
    });
    const confirmButton = screen.getByRole('button', {
      name: /borrar estadísticas/i,
    });

    expect(dialog.parentElement?.parentElement).toBe(document.body);
    expect(confirmation).toHaveFocus();
    expect(confirmButton).toBeDisabled();

    fireEvent.change(confirmation, { target: { value: 'REINICIAR' } });
    expect(confirmButton).toBeEnabled();
    fireEvent.click(confirmButton);

    expect(value.resetStats).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reveals the hole card once the dealer turn starts', () => {
    renderGame(
      makeGameValue({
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
      makeGameValue({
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

  it('asks before discarding an active round', () => {
    const value = makeGameValue({ state: playerTurnState });

    renderGame(value);
    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));

    const confirmation = screen.getByRole('dialog', {
      name: /iniciar una nueva ronda/i,
    });

    expect(confirmation).toBeInTheDocument();
    expect(confirmation.parentElement?.parentElement).toBe(document.body);
    expect(screen.getByText(/no se sumará a las estadísticas/i)).toBeInTheDocument();
    expect(value.startRound).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /seguir jugando/i })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: /seguir jugando/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(value.startRound).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));
    fireEvent.click(screen.getByRole('button', { name: /sí, nuevo juego/i }));

    expect(value.startRound).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('starts immediately when idle or the previous round is over', () => {
    const idleValue = makeGameValue();
    const { rerender } = renderWithGame(<Blackjack />, idleValue);

    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));

    expect(idleValue.startRound).toHaveBeenCalledOnce();

    const finishedValue = makeGameValue({
      state: {
        ...playerTurnState,
        phase: 'round-over',
        result: { winner: 'player', reason: 'player-higher-total' },
      },
    });

    rerender(<GameContext value={finishedValue}><Blackjack /></GameContext>);
    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));

    expect(finishedValue.startRound).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the confirmation when the round ends before a choice', () => {
    const value = makeGameValue({ state: playerTurnState });
    const { rerender } = renderWithGame(<Blackjack />, value);

    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));

    const finishedValue = makeGameValue({
      state: {
        ...playerTurnState,
        phase: 'round-over',
        result: { winner: 'player', reason: 'player-higher-total' },
      },
    });

    rerender(<GameContext value={finishedValue}><Blackjack /></GameContext>);

    expect(screen.queryByRole('dialog', { name: /iniciar una nueva ronda/i }))
      .not.toBeInTheDocument();
  });

  it('calls the game actions from the controls', () => {
    const value = makeGameValue({ state: playerTurnState });

    renderGame(value);

    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));
    fireEvent.click(screen.getByRole('button', { name: /sí, nuevo juego/i }));
    fireEvent.click(screen.getByRole('button', { name: /pedir carta/i }));
    fireEvent.click(screen.getByRole('button', { name: /plantarse/i }));

    expect(value.startRound).toHaveBeenCalledOnce();
    expect(value.hit).toHaveBeenCalledOnce();
    expect(value.stand).toHaveBeenCalledOnce();
  });
});
