import { useCallback, useRef, useState } from 'react';
import { Frown, Handshake, Trophy } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import type { RoundWinner } from '@/types/blackjack';
import { getGameStatus } from '@/utils/gameStatus';
import { useModalDialog } from '@/hooks/useModalDialog';

const TITLES: Record<RoundWinner, string> = {
  player: '¡Ganaste!',
  dealer: 'Perdiste',
  push: 'Empate',
};

const TITLE_STYLES: Record<RoundWinner, string> = {
  player: 'text-gold',
  dealer: 'text-red-300',
  push: 'text-cream',
};

export const ResultDialog = () => {
  const { state, playerScore, dealerScore, startRound } = useGame();
  const [dismissedRound, setDismissedRound] = useState<number | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const result = state.result;
  const visible =
    state.phase === 'round-over' &&
    result !== null &&
    dismissedRound !== state.roundId;
  const close = useCallback(
    () => setDismissedRound(state.roundId),
    [state.roundId],
  );

  useModalDialog({
    active: visible,
    containerRef: dialogRef,
    initialFocusRef: primaryRef,
    onEscape: close,
  });

  if (!visible || result === null) {
    return null;
  }

  const Icon =
    result.winner === 'player'
      ? Trophy
      : result.winner === 'dealer'
        ? Frown
        : Handshake;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        aria-describedby="result-message result-scores"
        className="w-full max-w-sm rounded-3xl border border-cream/15 bg-felt-dark p-6 text-center shadow-2xl shadow-black/60 sm:p-8"
      >
        <Icon
          aria-hidden="true"
          className={`mx-auto size-12 ${TITLE_STYLES[result.winner]}`}
        />
        <h2
          id="result-title"
          className={`mt-4 text-3xl font-bold ${TITLE_STYLES[result.winner]}`}
        >
          {TITLES[result.winner]}
        </h2>
        <p id="result-message" className="mt-3 text-sm text-cream/80">
          {getGameStatus(state)}
        </p>

        <dl
          id="result-scores"
          className="mt-5 grid grid-cols-2 gap-3"
          aria-label="Puntajes finales"
        >
          <div className="rounded-xl border border-cream/10 bg-black/10 px-3 py-2">
            <dt className="text-xs text-cream/70">Tu puntaje</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-cream">
              {playerScore.total}
            </dd>
          </div>
          <div className="rounded-xl border border-cream/10 bg-black/10 px-3 py-2">
            <dt className="text-xs text-cream/70">Puntaje de la banca</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-cream">
              {dealerScore.total}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3">
          <button
            ref={primaryRef}
            type="button"
            onClick={() => {
              setDismissedRound(state.roundId);
              startRound();
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gold px-5 py-2 text-sm font-semibold text-ink transition hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Nuevo Juego
          </button>
          <button
            type="button"
            onClick={() => setDismissedRound(state.roundId)}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-cream/20 px-5 py-2 text-sm font-semibold text-cream/80 transition hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
