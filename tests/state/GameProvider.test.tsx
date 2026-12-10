import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameProvider } from '@/contexts/GameProvider';
import { useGame } from '@/contexts/GameContext';

const GameProbe = () => {
  const { state, startRound, hit, stand } = useGame();

  return (
    <div>
      <span data-testid="phase">{state.phase}</span>
      <span data-testid="result">{state.result?.reason ?? 'none'}</span>
      <button type="button" onClick={startRound}>
        start
      </button>
      <button type="button" onClick={hit}>
        hit
      </button>
      <button type="button" onClick={stand}>
        stand
      </button>
    </div>
  );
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
