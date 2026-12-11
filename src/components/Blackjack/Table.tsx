import { Spade } from 'lucide-react';
import { GAME_RULES } from '@/config/gameRules';
import type { GameState, HandScore } from '@/types/blackjack';
import { getGameStatus } from '@/utils/gameStatus';
import { Controls } from './Controls';
import { Hand } from './Hand';
import { Scoreboard } from './Scoreboard';

interface TableProps {
  readonly state: GameState;
  readonly playerScore: HandScore;
  readonly dealerScore: HandScore;
  readonly onStart: () => void;
  readonly onHit: () => void;
  readonly onStand: () => void;
}

export const Table = ({
  state,
  playerScore,
  dealerScore,
  onStart,
  onHit,
  onStand,
}: TableProps) => {
  const dealerHiddenIndex =
    !state.dealerHoleRevealed && state.dealerHand.length > 1 ? 1 : undefined;

  return (
    <section className="relative w-full max-w-3xl overflow-hidden rounded-[2rem] border border-cream/15 bg-felt/80 shadow-2xl shadow-black/50 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_55%)]" />

      <div className="relative space-y-6 p-5 sm:p-8 lg:space-y-3 lg:p-4">
        <header className="text-center">
          <div className="mb-2 flex items-center justify-center gap-2 text-gold lg:mb-1">
            <Spade aria-hidden="true" className="size-5" />
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.35em]">
              Mesa de Blackjack
            </span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-cream sm:text-5xl lg:text-4xl">
            Blackjack
          </h1>
        </header>

        <Scoreboard
          playerScore={playerScore}
          dealerScore={dealerScore}
          status={getGameStatus(state)}
        />

        <div className="space-y-6 rounded-2xl border border-cream/10 bg-felt-dark/25 p-4 sm:p-6 lg:space-y-2 lg:p-3">
          <Hand
            title="Banca"
            cards={state.dealerHand}
            hiddenIndex={dealerHiddenIndex}
            active={state.phase === 'dealer-turn'}
          />
          <div className="h-px bg-cream/10" />
          <Hand
            title="Tú"
            cards={state.playerHand}
            active={state.phase === 'player-turn'}
          />
        </div>

        <Controls
          phase={state.phase}
          roundId={state.roundId}
          onStart={onStart}
          onHit={onHit}
          onStand={onStand}
        />

        <footer className="text-center text-[0.65rem] uppercase tracking-[0.25em] text-cream/40">
          Sin apuestas · 1 baraja · {GAME_RULES.dealerSoft17}
        </footer>
      </div>
    </section>
  );
};
