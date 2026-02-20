import { useConfigStore } from '../../stores/config-store.ts';

export function BoardSizeSelector() {
  const config = useConfigStore((s) => s.config);
  const setBoardSize = useConfigStore((s) => s.setBoardSize);
  const { rows, cols } = config.boardConfig;

  return (
    <div className="flex gap-16 items-start flex-wrap">
      <div className="flex-1 space-y-10 min-w-[300px] max-w-md">
        <div>
          <h3 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Board Dimensions
          </h3>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
            Shape your battlefield.
          </p>
        </div>

        <div className="space-y-10">
          <SliderField label="Rows" value={rows} onChange={(v) => setBoardSize(v, cols)} />
          <SliderField label="Columns" value={cols} onChange={(v) => setBoardSize(rows, v)} />
        </div>

        <div
          className="inline-flex items-center gap-3 px-5 py-3 rounded-lg"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
        >
          <span className="text-3xl font-extrabold" style={{ color: 'var(--gold)' }}>
            {rows}×{cols}
          </span>
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
            = {rows * cols} squares
          </span>
        </div>
      </div>

      <div className="flex-1 flex justify-center pt-4 min-w-[220px]">
        <div
          className="grid rounded-xl overflow-hidden"
          style={{
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            width: `min(${cols * 2.4}rem, 28rem)`,
            aspectRatio: `${cols} / ${rows}`,
            boxShadow: '0 0 40px var(--gold-glow), 0 12px 40px rgba(0,0,0,0.4)',
            border: '2px solid var(--border-medium)',
          }}
        >
          {Array.from({ length: rows * cols }, (_, i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const isLight = (row + col) % 2 === 0;
            return <div key={i} style={{ background: isLight ? 'var(--board-light)' : 'var(--board-dark)' }} />;
          })}
        </div>
      </div>
    </div>
  );
}

function SliderField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
        <span
          className="font-bold text-lg w-10 text-center rounded-md py-1"
          style={{ color: 'var(--gold)', background: 'var(--gold-glow)' }}
        >
          {value}
        </span>
      </label>
      <input
        type="range"
        min={4}
        max={16}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-xs mt-2 px-0.5" style={{ color: 'var(--text-muted)' }}>
        <span>4</span>
        <span>8</span>
        <span>12</span>
        <span>16</span>
      </div>
    </div>
  );
}
