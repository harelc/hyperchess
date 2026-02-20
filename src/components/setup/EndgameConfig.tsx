import { useConfigStore } from '../../stores/config-store.ts';

export function EndgameConfig() {
  const config = useConfigStore((s) => s.config);
  const updatePieceType = useConfigStore((s) => s.updatePieceType);

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
          Victory Conditions
        </h3>
        <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
          Select which piece type(s) must be captured to win. When a player captures an opponent's target piece, they
          win the game.
        </p>
      </div>

      <div className="space-y-3 max-w-lg">
        {config.pieceTypes.map((pt) => (
          <label
            key={pt.id}
            className="flex items-center gap-5 p-5 rounded-xl cursor-pointer transition-all duration-200 hover:scale-[1.01]"
            style={{
              background: pt.isTargetPiece ? 'var(--gold-glow)' : 'var(--bg-card)',
              border: pt.isTargetPiece ? '1px solid var(--gold-dim)' : '1px solid var(--border-subtle)',
              boxShadow: pt.isTargetPiece ? '0 0 20px var(--gold-glow)' : 'none',
            }}
          >
            <div
              className="relative w-5 h-5 rounded border transition-colors"
              style={{
                borderColor: pt.isTargetPiece ? 'var(--gold)' : 'var(--border-medium)',
                background: pt.isTargetPiece ? 'var(--gold)' : 'transparent',
              }}
            >
              <input
                type="checkbox"
                checked={pt.isTargetPiece}
                onChange={(e) => updatePieceType(pt.id, { isTargetPiece: e.target.checked })}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              {pt.isTargetPiece && (
                <span className="absolute inset-0 flex items-center justify-center text-[0.6rem] text-black font-bold">
                  ✓
                </span>
              )}
            </div>
            <span className="text-2xl">{pt.symbol}</span>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {pt.name}
            </span>
            {pt.isTargetPiece && (
              <span
                className="ml-auto text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full"
                style={{ background: 'var(--gold)', color: 'var(--bg-deep)' }}
              >
                Target
              </span>
            )}
          </label>
        ))}
      </div>

      {!config.pieceTypes.some((pt) => pt.isTargetPiece) && (
        <div
          className="text-sm p-5 rounded-xl border border-dashed"
          style={{ borderColor: 'var(--gold-dim)', color: 'var(--gold)', background: 'var(--gold-glow)' }}
        >
          At least one piece type must be marked as a target for the game to have a win condition.
        </div>
      )}
    </div>
  );
}
