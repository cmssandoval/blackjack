import { useEffect, useRef, useState } from 'react';
import { Frown, Handshake, Trophy } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import type { RoundWinner } from '@/types/blackjack';
import { getGameStatus } from '@/utils/gameStatus';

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
  const { state, startRound } = useGame();
  const [dismissedRound, setDismissedRound] = useState<number | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const result = state.result;
  const visible =
    state.phase === 'round-over' &&
    result !== null &&
    dismissedRound !== state.roundId;

  useEffect(() => {
    if (!visible) {
      return;
    }

    primaryRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDismissedRound(state.roundId);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, state.roundId]);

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
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        aria-describedby="result-message"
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
