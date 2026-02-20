import { motion } from 'framer-motion';
import { Board } from './Board.tsx';
import { GameInfo } from './GameInfo.tsx';
import { useGameStore } from '../../stores/game-store.ts';
import { useUIStore } from '../../stores/ui-store.ts';
import { Footer } from '../shared/Footer.tsx';

export function GameScreen() {
  const gameState = useGameStore((s) => s.gameState);
  const setScreen = useUIStore((s) => s.setScreen);

  if (!gameState) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Ambient glow */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, var(--gold-glow) 0%, transparent 70%)', filter: 'blur(60px)' }}
      />

      {/* Header */}
      <header
        className="relative w-full px-10 py-5"
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(26,24,22,0.6)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setScreen('setup')}
            className="text-sm font-semibold transition-all duration-200 hover:scale-[1.02]"
            style={{ color: 'var(--gold)' }}
          >
            ← Setup
          </button>
          <div className="flex items-center gap-3">
            <motion.span
              className="text-2xl"
              style={{ filter: 'drop-shadow(0 0 8px var(--gold-glow-strong))' }}
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              ♔
            </motion.span>
            <h1 className="text-xl font-extrabold tracking-tight">
              <span className="gold-shimmer">Hyper</span>
              <span style={{ color: 'var(--text-primary)' }}>Chess</span>
            </h1>
          </div>
          <div className="w-16" />
        </div>
      </header>

      {/* Game area */}
      <div className="flex-1 flex items-center justify-center gap-10 p-10 flex-wrap">
        <Board />
        <GameInfo />
      </div>

      <Footer />

      {/* Game over overlay */}
      {gameState.isGameOver && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="glass-card rounded-2xl p-10 text-center max-w-sm"
            style={{ boxShadow: '0 0 60px var(--gold-glow-strong), 0 20px 60px rgba(0,0,0,0.5)' }}
          >
            <motion.div
              className="text-5xl mb-5"
              style={{ filter: 'drop-shadow(0 0 12px var(--gold-glow-strong))' }}
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              👑
            </motion.div>
            <h2 className="text-2xl font-extrabold capitalize mb-3" style={{ color: 'var(--gold)' }}>
              {gameState.winner} wins!
            </h2>
            <p className="mb-8 text-sm" style={{ color: 'var(--text-muted)' }}>
              The {gameState.winner === 'white' ? 'black' : 'white'} target piece has been captured.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => useGameStore.getState().resetGame()}
                className="px-8 py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all duration-300 hover:scale-[1.03]"
                style={{
                  background: 'var(--gold)',
                  color: 'var(--bg-deep)',
                  boxShadow: '0 0 24px var(--gold-glow-strong), 0 4px 12px rgba(0,0,0,0.3)',
                }}
              >
                Play Again
              </button>
              <button
                onClick={() => setScreen('setup')}
                className="px-8 py-3 rounded-lg font-semibold text-sm uppercase tracking-wider transition-all duration-200 hover:scale-[1.02]"
                style={{
                  background: 'var(--bg-card)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                New Setup
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
