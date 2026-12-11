import type { HandScore } from '@/types/blackjack';

interface ScorePanelProps {
  readonly label: string;
  readonly score: HandScore;
}

const ScorePanel = ({ label, score }: ScorePanelProps) => (
  <div className="rounded-2xl border border-cream/10 bg-felt-dark/50 px-4 py-3 text-center lg:px-3 lg:py-2">
    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-cream/60">
      {label}
    </p>
    <p className="mt-1 text-3xl font-bold tabular-nums text-cream sm:text-4xl lg:text-3xl">
      {score.total}
    </p>
    <div className="mt-1 flex min-h-5 items-center justify-center gap-1 lg:mt-0 lg:min-h-4">
      {score.isBlackjack && (
        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-gold">
          Blackjack
        </span>
      )}
      {score.isBust && (
        <span className="rounded-full bg-danger/25 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-red-200">
          Pasado
        </span>
      )}
      {score.isSoft && !score.isBlackjack && !score.isBust && (
        <span className="rounded-full bg-cream/10 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-cream/70">
          Blanda
        </span>
      )}
    </div>
  </div>
);

interface ScoreboardProps {
  readonly playerScore: HandScore;
  readonly dealerScore: HandScore;
  readonly status: string;
}

export const Scoreboard = ({ playerScore, dealerScore, status }: ScoreboardProps) => (
  <div className="space-y-4 lg:space-y-2">
    <div className="grid grid-cols-2 gap-3">
      <ScorePanel label="Tú" score={playerScore} />
      <ScorePanel label="Banca" score={dealerScore} />
    </div>
    <p
      role="status"
      aria-live="polite"
      className="min-h-6 text-center text-sm font-medium text-cream/90 sm:text-base lg:min-h-5 lg:text-sm"
    >
      {status}
    </p>
  </div>
);
