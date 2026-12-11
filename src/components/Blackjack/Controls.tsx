import { Flag, Plus, RotateCcw } from 'lucide-react';
import type { GamePhase } from '@/types/blackjack';

interface ControlsProps {
  readonly phase: GamePhase;
  readonly onStart: () => void;
  readonly onHit: () => void;
  readonly onStand: () => void;
}

const baseButton =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed sm:flex-none sm:px-5';

export const Controls = ({ phase, onStart, onHit, onStand }: ControlsProps) => {
  const canAct = phase === 'player-turn';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={onStart}
        className={`${baseButton} border border-cream/20 bg-felt-dark/60 text-cream hover:bg-felt-dark`}
      >
        <RotateCcw aria-hidden="true" className="size-4" />
        Nuevo Juego
      </button>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onHit}
          disabled={!canAct}
          className={`${baseButton} bg-gold text-ink hover:bg-gold/90 disabled:border disabled:border-cream/20 disabled:bg-felt-dark/70 disabled:text-cream/80`}
        >
          <Plus aria-hidden="true" className="size-4" />
          Pedir carta
        </button>
        <button
          type="button"
          onClick={onStand}
          disabled={!canAct}
          className={`${baseButton} border border-gold/50 bg-transparent text-gold hover:bg-gold/10 disabled:border-cream/20 disabled:text-cream/80 disabled:hover:bg-transparent`}
        >
          <Flag aria-hidden="true" className="size-4" />
          Plantarse
        </button>
      </div>
    </div>
  );
};
