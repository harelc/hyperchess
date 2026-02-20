import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useUIStore } from '../../stores/ui-store.ts';
import { useConfigStore } from '../../stores/config-store.ts';
import { useGameStore } from '../../stores/game-store.ts';
import { BoardSizeSelector } from './BoardSizeSelector.tsx';
import { PieceEditor } from './PieceEditor.tsx';
import { BoardLayoutEditor } from './BoardLayoutEditor.tsx';
import { EndgameConfig } from './EndgameConfig.tsx';
import { Footer } from '../shared/Footer.tsx';
import type { SetupTab } from '../../stores/ui-store.ts';

const tabs: { id: SetupTab; label: string; icon: string }[] = [
  { id: 'board', label: 'Board', icon: '⊞' },
  { id: 'pieces', label: 'Pieces', icon: '♞' },
  { id: 'layout', label: 'Layout', icon: '⊡' },
  { id: 'rules', label: 'Rules', icon: '⚑' },
];

function useConfigValidation() {
  const config = useConfigStore((s) => s.config);
  return useMemo(() => {
    const errors: string[] = [];
    let hasWhite = false,
      hasBlack = false;
    for (const row of config.initialBoard) {
      for (const cell of row) {
        if (cell?.color === 'white') hasWhite = true;
        if (cell?.color === 'black') hasBlack = true;
      }
    }
    if (!hasWhite) errors.push('Place white pieces on the board');
    if (!hasBlack) errors.push('Place black pieces on the board');
    const hasTarget = config.pieceTypes.some((pt) => pt.isTargetPiece);
    if (!hasTarget) errors.push('Set a target piece in Rules');
    if (hasTarget) {
      const targetIds = new Set(config.pieceTypes.filter((pt) => pt.isTargetPiece).map((pt) => pt.id));
      let wt = false,
        bt = false;
      for (const row of config.initialBoard)
        for (const cell of row)
          if (cell && targetIds.has(cell.typeId)) {
            if (cell.color === 'white') wt = true;
            if (cell.color === 'black') bt = true;
          }
      if (!wt) errors.push('White needs a target piece on board');
      if (!bt) errors.push('Black needs a target piece on board');
    }
    return errors;
  }, [config]);
}

export function SetupScreen() {
  const setupTab = useUIStore((s) => s.setupTab);
  const setSetupTab = useUIStore((s) => s.setSetupTab);
  const setScreen = useUIStore((s) => s.setScreen);
  const config = useConfigStore((s) => s.config);
  const loadPreset = useConfigStore((s) => s.loadPreset);
  const startGame = useGameStore((s) => s.startGame);
  const errors = useConfigValidation();
  const canPlay = errors.length === 0;

  const handleStartGame = () => {
    if (!canPlay) return;
    startGame(config);
    setScreen('game');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Ambient glow */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, var(--gold-glow) 0%, transparent 70%)', filter: 'blur(60px)' }}
      />

      {/* Header */}
      <header className="relative w-full px-10 py-7" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-5">
            <motion.span
              className="text-4xl"
              style={{ filter: 'drop-shadow(0 0 8px var(--gold-glow-strong))' }}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              ♔
            </motion.span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                <span className="gold-shimmer">Hyper</span>
                <span style={{ color: 'var(--text-primary)' }}>Chess</span>
              </h1>
              <p className="text-xs tracking-[0.2em] uppercase mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Custom Chess Builder
              </p>
            </div>
          </div>

          <div className="flex gap-3 items-center">
            {(['standard', 'mini', 'blank'] as const).map((key) => (
              <button
                key={key}
                onClick={() => loadPreset(key)}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-[1.02]"
                style={{
                  background: 'var(--bg-card)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--gold-dim)';
                  e.currentTarget.style.color = 'var(--gold)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                {key === 'standard' ? '8×8 Standard' : key === 'mini' ? '5×5 Mini' : 'Blank'}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Tabs + Play */}
      <nav
        className="relative"
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(26,24,22,0.6)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center">
          {tabs.map((tab) => {
            const active = setupTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSetupTab(tab.id)}
                className="relative px-7 py-5 text-sm font-semibold transition-all duration-200 flex items-center gap-2.5"
                style={{ color: active ? 'var(--gold)' : 'var(--text-muted)' }}
              >
                <span className="text-lg">{tab.icon}</span>
                {tab.label}
                {active && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full"
                    style={{ background: 'var(--gold)' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            );
          })}

          <div className="ml-auto flex items-center gap-5 py-3 pr-2">
            {!canPlay && (
              <span className="text-xs max-w-[220px] text-right leading-tight" style={{ color: 'var(--text-muted)' }}>
                {errors[0]}
              </span>
            )}
            <button
              onClick={handleStartGame}
              disabled={!canPlay}
              className="group relative px-10 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all duration-300 overflow-hidden"
              style={{
                background: canPlay ? 'var(--gold)' : 'var(--bg-card)',
                color: canPlay ? 'var(--bg-deep)' : 'var(--text-muted)',
                cursor: canPlay ? 'pointer' : 'not-allowed',
                boxShadow: canPlay ? '0 0 24px var(--gold-glow-strong), 0 4px 12px rgba(0,0,0,0.3)' : 'none',
              }}
            >
              {canPlay && (
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)' }}
                />
              )}
              Play
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-10 py-10">
        <motion.div
          key={setupTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {setupTab === 'board' && <BoardSizeSelector />}
          {setupTab === 'pieces' && <PieceEditor />}
          {setupTab === 'layout' && <BoardLayoutEditor />}
          {setupTab === 'rules' && <EndgameConfig />}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
