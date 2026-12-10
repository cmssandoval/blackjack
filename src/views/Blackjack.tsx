import { useGame } from '@/contexts/GameContext';
import { Table } from '@/components/Blackjack/Table';

export const Blackjack = () => {
  const { state, playerScore, dealerScore, startRound, hit, stand } =
    useGame();

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <Table
        state={state}
        playerScore={playerScore}
        dealerScore={dealerScore}
        onStart={startRound}
        onHit={hit}
        onStand={stand}
      />
    </main>
  );
};
