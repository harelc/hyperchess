import { useGameStore } from '../../stores/game-store.ts';
import { useConfigStore } from '../../stores/config-store.ts';

function useSymbol(typeId: string): string {
  const pieceType = useConfigStore((s) => s.config.pieceTypes.find((pt) => pt.id === typeId));
  return pieceType?.symbol ?? typeId;
}

function CapturedSymbol({ typeId, color }: { typeId: string; color: 'white' | 'black' }) {
  const symbol = useSymbol(typeId);
  return (
    <span
      className="text-lg"
      style={{
        color: color === 'black' ? 'var(--text-primary)' : 'var(--text-muted)',
        textShadow: color === 'white' ? '0 0 2px rgba(255,255,255,0.3)' : undefined,
      }}
    >
      {symbol}
    </span>
  );
}

export function GameInfo() {
  const gameState = useGameStore((s) => s.gameState);
  const config = useGameStore((s) => s.config);
  const undo = useGameStore((s) => s.undo);
  const resetGame = useGameStore((s) => s.resetGame);

  if (!gameState || !config) return null;

  const captured = { white: [] as string[], black: [] as string[] };
  for (const move of gameState.moveHistory) {
    if (move.captured) {
      const capturedColor = move.color === 'white' ? 'black' : 'white';
      captured[capturedColor].push(move.captured);
    }
  }

  const activeColor = gameState.isGameOver ? gameState.winner : gameState.currentTurn;

  return (
    <div className="flex flex-col gap-5 min-w-[220px]">
      {/* Turn indicator */}
      <div className="glass-card rounded-xl p-6" style={{ boxShadow: '0 0 20px var(--gold-glow)' }}>
        <div className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
          {gameState.isGameOver ? 'Winner' : 'Current Turn'}
        </div>
        <div className="flex items-center gap-4">
          <div
            className="w-7 h-7 rounded-full border-2"
            style={{
              backgroundColor: activeColor === 'white' ? '#f5f0e8' : '#1a1512',
              borderColor: activeColor === 'white' ? 'var(--border-medium)' : 'var(--border-subtle)',
              boxShadow: '0 0 8px var(--gold-glow)',
            }}
          />
          <span className="text-xl font-bold capitalize" style={{ color: 'var(--gold)' }}>
            {gameState.isGameOver ? `${gameState.winner} wins!` : gameState.currentTurn}
          </span>
        </div>
      </div>

      {/* Captured pieces */}
      {(captured.white.length > 0 || captured.black.length > 0) && (
        <div className="glass-card rounded-xl p-5">
          <div className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            Captured
          </div>
          {captured.black.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {captured.black.map((typeId, i) => (
                <CapturedSymbol key={i} typeId={typeId} color="black" />
              ))}
            </div>
          )}
          {captured.white.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {captured.white.map((typeId, i) => (
                <CapturedSymbol key={i} typeId={typeId} color="white" />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Move history */}
      {gameState.moveHistory.length > 0 && (
        <div className="glass-card rounded-xl p-5">
          <div className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            Moves
          </div>
          <div className="max-h-56 overflow-y-auto space-y-1" style={{ fontFamily: 'var(--font-mono)' }}>
            {gameState.moveHistory.map((move, i) => {
              const pieceType = config.pieceTypes.find((pt) => pt.id === move.pieceTypeId);
              const fromStr = `${String.fromCharCode(97 + move.from.col)}${move.from.row + 1}`;
              const toStr = `${String.fromCharCode(97 + move.to.col)}${move.to.row + 1}`;
              const captureStr = move.captured ? 'x' : '-';
              return (
                <div key={i} className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--text-muted)' }} className="mr-2">
                    {Math.floor(i / 2) + 1}
                    {i % 2 === 0 ? '.' : '…'}
                  </span>
                  <span style={{ color: 'var(--gold)' }}>{pieceType?.symbol}</span> {fromStr}
                  {captureStr}
                  {toStr}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={undo}
          disabled={gameState.moveHistory.length === 0}
          className="flex-1 px-5 py-3 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-[1.02]"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          Undo
        </button>
        <button
          onClick={resetGame}
          className="flex-1 px-5 py-3 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-[1.02]"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
