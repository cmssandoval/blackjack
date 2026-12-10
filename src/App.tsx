import { GameProvider } from '@/contexts/GameProvider';
import { Blackjack } from '@/views/Blackjack';

const App = () => (
  <GameProvider>
    <Blackjack />
  </GameProvider>
);

export default App;
