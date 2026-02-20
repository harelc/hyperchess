import { SetupScreen } from './components/setup/SetupScreen.tsx';
import { GameScreen } from './components/game/GameScreen.tsx';
import { useUIStore } from './stores/ui-store.ts';

export default function App() {
  const screen = useUIStore((s) => s.screen);

  return screen === 'setup' ? <SetupScreen /> : <GameScreen />;
}
