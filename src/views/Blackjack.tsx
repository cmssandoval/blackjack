import { useGame } from '@/contexts/GameContext';
import { StatsPanel } from '@/components/Blackjack/StatsPanel';
import { Table } from '@/components/Blackjack/Table';

export const Blackjack = () => {
  const { state, playerScore, dealerScore, startRound, hit, stand } =
    useGame();

  return (
    <main className="flex min-h-screen justify-center px-4 py-8">
      <div className="w-full max-w-3xl space-y-6">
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
