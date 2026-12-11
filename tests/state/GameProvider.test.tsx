import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameProvider } from '@/contexts/GameProvider';
import { useGame } from '@/contexts/GameContext';
import { EMPTY_STATS } from '@/schemas/stats';
import { STATS_STORAGE_KEY } from '@/utils/stats';

const GameProbe = () => {
  const { state, stats, startRound, hit, stand, resetStats } = useGame();

  return (
    <div>
      <span data-testid="phase">{state.phase}</span>
      <span data-testid="result">{state.result?.reason ?? 'none'}</span>
      <span data-testid="rounds">{stats.roundsPlayed}</span>
      <button type="button" onClick={startRound}>
        start
      </button>
      <button type="button" onClick={hit}>
        hit
      </button>
      <button type="button" onClick={stand}>
        stand
      </button>
      <button type="button" onClick={resetStats}>
        reset-stats
      </button>
    </div>
  );
};

const finishRound = (label: string) => {
  fireEvent.click(screen.getByRole('button', { name: label }));

  if (screen.getByTestId('phase').textContent === 'player-turn') {
    fireEvent.click(screen.getByRole('button', { name: 'stand' }));
  }

  for (let step = 0; step < 30; step += 1) {
    act(() => {
      vi.advanceTimersByTime(100);
    });
  }
};

describe('useGame', () => {
  it('throws when used outside a GameProvider', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Orphan = () => {
      useGame();

      return null;
    };

    expect(() => render(<Orphan />)).toThrow(/GameProvider/);

    errorSpy.mockRestore();
  });
});

describe('GameProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('plays the dealer turn automatically until the round ends', () => {
    render(
      <GameProvider dealerStepDelayMs={100}>
        <GameProbe />
      </GameProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'start' }));

    if (screen.getByTestId('phase').textContent === 'player-turn') {
      fireEvent.click(screen.getByRole('button', { name: 'stand' }));
      expect(screen.getByTestId('phase')).toHaveTextContent('dealer-turn');
    }

    for (let step = 0; step < 30; step += 1) {
      act(() => {
        vi.advanceTimersByTime(100);
      });
    }

    expect(screen.getByTestId('phase')).toHaveTextContent('round-over');
    expect(screen.getByTestId('result')).not.toHaveTextContent('none');
  });

  it('records every finished round once and persists it', () => {
    render(
      <GameProvider dealerStepDelayMs={100}>
        <GameProbe />
      </GameProvider>,
    );

    finishRound('start');

    expect(screen.getByTestId('rounds')).toHaveTextContent('1');

    const firstStored = JSON.parse(
      window.localStorage.getItem(STATS_STORAGE_KEY) ?? 'null',
    );

    expect(firstStored).toMatchObject({ roundsPlayed: 1 });

    finishRound('start');

    expect(screen.getByTestId('rounds')).toHaveTextContent('2');

    const secondStored = JSON.parse(
      window.localStorage.getItem(STATS_STORAGE_KEY) ?? 'null',
    );

    expect(secondStored).toMatchObject({ roundsPlayed: 2 });
  });

  it('loads stored stats and resets them from the context', () => {
    const stored = {
      ...EMPTY_STATS,
      roundsPlayed: 2,
      wins: 2,
      currentStreak: 2,
      bestStreak: 2,
    };

    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stored));

    render(
      <GameProvider dealerStepDelayMs={100}>
        <GameProbe />
      </GameProvider>,
    );

    expect(screen.getByTestId('rounds')).toHaveTextContent('2');

    fireEvent.click(screen.getByRole('button', { name: 'reset-stats' }));

    expect(screen.getByTestId('rounds')).toHaveTextContent('0');
    expect(window.localStorage.getItem(STATS_STORAGE_KEY)).toBeNull();
  });

  it('falls back to empty stats when storage is corrupt', () => {
    window.localStorage.setItem(STATS_STORAGE_KEY, '{oops');

    render(
      <GameProvider dealerStepDelayMs={100}>
        <GameProbe />
      </GameProvider>,
    );

    expect(screen.getByTestId('rounds')).toHaveTextContent('0');
  });

  it('starts idle before any round', () => {
    render(
      <GameProvider dealerStepDelayMs={100}>
        <GameProbe />
      </GameProvider>,
    );

    expect(screen.getByTestId('phase')).toHaveTextContent('idle');
    expect(screen.getByTestId('result')).toHaveTextContent('none');
  });
});
