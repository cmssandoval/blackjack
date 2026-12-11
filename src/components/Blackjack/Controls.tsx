import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Flag, Plus, RotateCcw } from 'lucide-react';
import type { GamePhase } from '@/types/blackjack';
import { useModalDialog } from '@/hooks/useModalDialog';

interface ControlsProps {
  readonly phase: GamePhase;
  readonly roundId: number;
  readonly onStart: () => void;
  readonly onHit: () => void;
  readonly onStand: () => void;
}

const baseButton =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed sm:flex-none sm:px-5';

export const Controls = ({
  phase,
  roundId,
  onStart,
  onHit,
  onStand,
}: ControlsProps) => {
  const [confirmationRoundId, setConfirmationRoundId] = useState<number | null>(
    null,
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const canAct = phase === 'player-turn';
  const roundInProgress = phase === 'player-turn' || phase === 'dealer-turn';
  const visible = confirmationRoundId === roundId && roundInProgress;

  const closeConfirmation = useCallback(() => setConfirmationRoundId(null), []);
  const confirmRestart = useCallback(() => {
    setConfirmationRoundId(null);
    onStart();
  }, [onStart]);
  const handleStart = useCallback(() => {
    if (roundInProgress) {
      setConfirmationRoundId(roundId);
      return;
    }

    setConfirmationRoundId(null);
    onStart();
  }, [onStart, roundId, roundInProgress]);

  useModalDialog({
    active: visible,
    containerRef: dialogRef,
    initialFocusRef: cancelRef,
    onEscape: closeConfirmation,
  });

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={handleStart}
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

      {visible && (
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-game-confirm-title"
              aria-describedby="new-game-confirm-description"
              className="w-full max-w-sm rounded-3xl border border-cream/15 bg-felt-dark p-6 shadow-2xl shadow-black/60 sm:p-8"
            >
              <h2
                id="new-game-confirm-title"
                className="text-xl font-bold text-cream"
              >
                ¿Iniciar una nueva ronda?
              </h2>
              <p
                id="new-game-confirm-description"
                className="mt-3 text-sm text-cream/80"
              >
                La ronda actual se descartará y no se sumará a las estadísticas.
              </p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={closeConfirmation}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-cream/20 px-4 py-2 text-sm font-semibold text-cream/80 transition hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  Seguir jugando
                </button>
                <button
                  type="button"
                  onClick={confirmRestart}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink transition hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  Sí, nuevo juego
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      )}
    </div>
  );
};
