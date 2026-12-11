import { ResultDialog } from '@/components/Blackjack/ResultDialog';
import { GameProvider } from '@/contexts/GameProvider';
import { Blackjack } from '@/views/Blackjack';

const App = () => (
  <GameProvider>
    <Blackjack />
    <ResultDialog />
  </GameProvider>
);

export default App;
