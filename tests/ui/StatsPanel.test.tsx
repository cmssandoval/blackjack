import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatsPanel } from '@/components/Blackjack/StatsPanel';
import { EMPTY_STATS } from '@/schemas/stats';
import type { Stats } from '@/schemas/stats';
import { makeGameValue, renderWithGame } from '../helpers/gameContext';

const stats: Stats = {
  ...EMPTY_STATS,
  roundsPlayed: 3,
  wins: 2,
  losses: 1,
  pushes: 0,
  currentStreak: 1,
  bestStreak: 2,
  playerBlackjacks: 1,
  playerBusts: 1,
  dealerBusts: 1,
};

const getStat = (label: string): HTMLElement => {
  const term = screen.getByText(label);
  const value = term.nextElementSibling;

  if (!(value instanceof HTMLElement)) {
    throw new Error(`No value found for ${label}`);
  }

  return value;
};

describe('StatsPanel', () => {
  it('shows the counters and the win rate', () => {
    renderWithGame(<StatsPanel />, makeGameValue({ stats }));

    const section = screen.getByRole('region', { name: /estadísticas/i });

    expect(within(section).getByText(/solo rondas terminadas/i)).toBeInTheDocument();
    expect(getStat('Rondas')).toHaveTextContent('3');
    expect(getStat('Victorias')).toHaveTextContent('2');
    expect(getStat('Derrotas')).toHaveTextContent('1');
    expect(getStat('% de victorias')).toHaveTextContent('67%');
    expect(getStat('Racha actual')).toHaveTextContent('1');
    expect(getStat('Mejor racha')).toHaveTextContent('2');
    expect(getStat('Blackjacks')).toHaveTextContent('1');
    expect(getStat('Pasadas')).toHaveTextContent('1');
    expect(getStat('Banca pasada')).toHaveTextContent('1');
  });

  it('shows 0% when no round has been played', () => {
    renderWithGame(<StatsPanel />, makeGameValue());

    expect(getStat('% de victorias')).toHaveTextContent('0%');
  });

  it('requires typing REINICIAR before resetting', () => {
    const value = makeGameValue({ stats });

    renderWithGame(<StatsPanel />, value);

    fireEvent.click(
      screen.getByRole('button', { name: /reiniciar estadísticas/i }),
    );

    const dialog = screen.getByRole('dialog', {
      name: /reiniciar estadísticas/i,
    });
    const confirm = within(dialog).getByRole('button', {
      name: /borrar estadísticas/i,
    });
    const input = within(dialog).getByRole('textbox', {
      name: /escribe reiniciar/i,
    });

    expect(confirm).toBeDisabled();

    fireEvent.change(input, { target: { value: 'reiniciar' } });
    expect(confirm).toBeDisabled();

    fireEvent.change(input, { target: { value: 'REINICIAR' } });
    expect(confirm).toBeEnabled();

    fireEvent.click(confirm);

    expect(value.resetStats).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('cancels without resetting', () => {
    const value = makeGameValue({ stats });

    renderWithGame(<StatsPanel />, value);

    fireEvent.click(
      screen.getByRole('button', { name: /reiniciar estadísticas/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: /cancelar/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(value.resetStats).not.toHaveBeenCalled();
  });

  it('closes the confirmation with Escape without resetting', () => {
    const value = makeGameValue({ stats });

    renderWithGame(<StatsPanel />, value);

    fireEvent.click(
      screen.getByRole('button', { name: /reiniciar estadísticas/i }),
    );
    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(value.resetStats).not.toHaveBeenCalled();
  });
});
