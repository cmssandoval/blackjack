import { useGame } from '@/contexts/GameContext';
import { StatsPanel } from '@/components/Blackjack/StatsPanel';
import { Table } from '@/components/Blackjack/Table';

export const Blackjack = () => {
  const { state, playerScore, dealerScore, startRound, hit, stand } =
    useGame();

  return (
    <main className="flex min-h-screen justify-center px-3 py-4 sm:px-4 sm:py-8 lg:py-3">
      <div className="grid w-full max-w-7xl grid-cols-1 justify-items-center gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(18rem,1fr)] lg:items-center">
        <Table
          state={state}
          playerScore={playerScore}
          dealerScore={dealerScore}
          onStart={startRound}
          onHit={hit}
          onStand={stand}
        />
        <StatsPanel />
      </div>
    </main>
  );
};
