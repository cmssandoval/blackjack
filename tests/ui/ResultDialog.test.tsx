import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResultDialog } from '@/components/Blackjack/ResultDialog';
import type { GameState } from '@/types/blackjack';
import { card } from '../helpers/cards';
import {
  idleGameState,
  makeGameValue,
  renderWithGame,
} from '../helpers/gameContext';

const roundOverState: GameState = {
  ...idleGameState,
  phase: 'round-over',
  roundId: 1,
  playerHand: [card('A', 'S'), card('K', 'H')],
  dealerHand: [card('9', 'S'), card('7', 'C')],
  dealerHoleRevealed: true,
  result: { winner: 'player', reason: 'player-blackjack' },
};

describe('ResultDialog', () => {
  it('announces the result, focuses the primary action and starts again', () => {
    const value = makeGameValue({ state: roundOverState });

    renderWithGame(<ResultDialog />, value);

    const dialog = screen.getByRole('dialog', { name: /ganaste/i });

    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute(
      'aria-describedby',
      'result-message result-scores',
    );
    expect(screen.getByText(/blackjack.*ganaste la ronda/i)).toBeInTheDocument();
    expect(screen.getByText('Tu puntaje')).toBeInTheDocument();
    expect(screen.getByText('Puntaje de la banca')).toBeInTheDocument();
    expect(screen.getByText('21')).toBeInTheDocument();
    expect(screen.getByText('16')).toBeInTheDocument();

    const startButton = screen.getByRole('button', { name: /nuevo juego/i });

    expect(startButton).toHaveFocus();

    fireEvent.click(startButton);

    expect(value.startRound).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('dismisses with the close button', () => {
    const value = makeGameValue({ state: roundOverState });

    renderWithGame(<ResultDialog />, value);

    fireEvent.click(screen.getByRole('button', { name: /cerrar/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(value.startRound).not.toHaveBeenCalled();
  });

  it('dismisses with Escape', () => {
    renderWithGame(<ResultDialog />, makeGameValue({ state: roundOverState }));

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the dealer victory and the push variants', () => {
    const dealerWin = makeGameValue({
      state: {
        ...roundOverState,
        result: { winner: 'dealer', reason: 'dealer-blackjack' },
      },
    });

    const { unmount } = renderWithGame(<ResultDialog />, dealerWin);

    expect(screen.getByRole('dialog', { name: /perdiste/i })).toBeInTheDocument();
    expect(screen.getByText(/la banca tiene blackjack/i)).toBeInTheDocument();

    unmount();

    renderWithGame(
      <ResultDialog />,
      makeGameValue({
        state: {
          ...roundOverState,
          result: { winner: 'push', reason: 'equal-total' },
        },
      }),
    );

    expect(screen.getByRole('dialog', { name: /empate/i })).toBeInTheDocument();
    expect(screen.getByText(/mismos puntos/i)).toBeInTheDocument();
  });

  it('stays hidden while the round is in progress', () => {
    renderWithGame(
      <ResultDialog />,
      makeGameValue({ state: { ...idleGameState, phase: 'player-turn' } }),
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
