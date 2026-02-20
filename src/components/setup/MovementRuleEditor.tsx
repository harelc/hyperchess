import type { MovementRule, SymmetryMode, MoveCapability, MoveDirection } from '../../types/index.ts';
import { expandSymmetry } from '../../engine/movement-rules.ts';

interface Props {
  rule: MovementRule;
  onChange: (rule: MovementRule) => void;
  onDelete: () => void;
}

const GRID_SIZE = 9;
const CENTER = 4;

export function MovementRuleEditor({ rule, onChange, onDelete }: Props) {
  const expandedVectors = expandSymmetry(rule.vector, rule.symmetry);

  const cellTypes = new Map<string, 'primary' | 'mirrored'>();

  for (let vi = 0; vi < expandedVectors.length; vi++) {
    const vec = expandedVectors[vi]!;
    const type = vi === 0 ? 'primary' : 'mirrored';
    const maxSteps =
      rule.maxRepeat === Infinity || rule.maxRepeat > 1
        ? Math.min(rule.maxRepeat === Infinity ? CENTER : rule.maxRepeat, CENTER)
        : 1;

    for (let s = 1; s <= maxSteps; s++) {
      const gRow = CENTER - vec.dRow * s;
      const gCol = CENTER + vec.dCol * s;
      if (gRow >= 0 && gRow < GRID_SIZE && gCol >= 0 && gCol < GRID_SIZE) {
        const key = `${gRow},${gCol}`;
        if (!cellTypes.has(key) || type === 'primary') {
          cellTypes.set(key, type);
        }
      }
    }
  }

  const handleCellClick = (gridRow: number, gridCol: number) => {
    if (gridRow === CENTER && gridCol === CENTER) return;
    const dRow = -(gridRow - CENTER);
    const dCol = gridCol - CENTER;
    if (dRow === 0 && dCol === 0) return;
    onChange({ ...rule, vector: { dRow, dCol } });
  };

  return (
    <div
      className="space-y-6 p-6 rounded-xl"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
    >
      {/* Visual grid */}
      <div>
        <div className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
          Click a cell to set the base direction. Symmetry expands it to all highlighted cells.
        </div>
        <div className="flex justify-center">
          <div
            className="grid gap-[2px] rounded-xl overflow-hidden p-1.5"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              width: `${GRID_SIZE * 2.6}rem`,
              background: 'var(--bg-deep)',
            }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
              const row = Math.floor(i / GRID_SIZE);
              const col = i % GRID_SIZE;
              const key = `${row},${col}`;
              const isCenter = row === CENTER && col === CENTER;
              const cellType = cellTypes.get(key);

              let bg: string;
              let hoverBg: string;
              let content: React.ReactNode = null;

              if (isCenter) {
                bg = 'var(--gold)';
                hoverBg = bg;
                content = (
                  <span className="text-xs font-bold" style={{ color: 'var(--bg-deep)' }}>
                    ♟
                  </span>
                );
              } else if (cellType === 'primary') {
                bg = '#c06020';
                hoverBg = '#d47030';
                content = (
                  <span className="text-[0.55rem]" style={{ color: 'rgba(255,255,255,0.9)' }}>
                    ●
                  </span>
                );
              } else if (cellType === 'mirrored') {
                bg = '#7a5030';
                hoverBg = '#8a6040';
                content = (
                  <span className="text-[0.55rem]" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    ●
                  </span>
                );
              } else {
                bg = 'var(--bg-surface)';
                hoverBg = 'var(--bg-card)';
              }

              return (
                <button
                  key={i}
                  onClick={() => handleCellClick(row, col)}
                  className="aspect-square flex items-center justify-center rounded-sm transition-colors cursor-pointer"
                  style={{ background: bg }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = hoverBg;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = bg;
                  }}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-6 mt-4 justify-center text-sm" style={{ color: 'var(--text-muted)' }}>
          <span className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-sm inline-block" style={{ background: '#c06020' }} />
            Base direction
          </span>
          {expandedVectors.length > 1 && (
            <span className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-sm inline-block" style={{ background: '#7a5030' }} />
              Mirrored ({expandedVectors.length} total)
            </span>
          )}
          <span className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-sm inline-block" style={{ background: 'var(--gold)' }} />
            Piece
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="Symmetry"
          value={rule.symmetry}
          onChange={(v) => {
            const sym = v as SymmetryMode;
            const directionMeaningless = sym === 'mirror-row' || sym === 'mirror-both' || sym === 'full';
            onChange({ ...rule, symmetry: sym, direction: directionMeaningless ? 'any' : rule.direction });
          }}
        >
          <option value="none">Single direction</option>
          <option value="mirror-col">Left & right (↔)</option>
          <option value="mirror-row">Forward & backward (↕)</option>
          <option value="mirror-both">4 directions (↔↕)</option>
          <option value="full">All 8 directions</option>
        </SelectField>

        <SelectField
          label="Repeat"
          value={rule.maxRepeat === Infinity ? 'inf' : String(rule.maxRepeat)}
          onChange={(v) => onChange({ ...rule, maxRepeat: v === 'inf' ? Infinity : Number(v) })}
        >
          <option value="1">1 (single step)</option>
          <option value="2">2 steps</option>
          <option value="3">3 steps</option>
          <option value="inf">Slide until blocked</option>
        </SelectField>

        <SelectField
          label="Capability"
          value={rule.capability}
          onChange={(v) => onChange({ ...rule, capability: v as MoveCapability })}
        >
          <option value="both">Move & Capture</option>
          <option value="move">Move only</option>
          <option value="capture">Capture only</option>
        </SelectField>

        {rule.symmetry === 'none' || rule.symmetry === 'mirror-col' ? (
          <SelectField
            label="Direction"
            value={rule.direction}
            onChange={(v) => onChange({ ...rule, direction: v as MoveDirection })}
          >
            <option value="any">Any direction</option>
            <option value="forward">Forward only (toward opponent)</option>
            <option value="backward">Backward only</option>
          </SelectField>
        ) : (
          <div>
            <label className="text-sm font-semibold block mb-2" style={{ color: 'var(--text-muted)' }}>
              Direction
            </label>
            <div
              className="w-full px-5 py-3 rounded-lg text-sm"
              style={{
                background: 'var(--bg-surface)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              All (covered by symmetry)
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-3 cursor-pointer group">
          <div
            className="relative w-5 h-5 rounded border transition-colors"
            style={{
              borderColor: rule.isJump ? 'var(--gold)' : 'var(--border-medium)',
              background: rule.isJump ? 'var(--gold)' : 'transparent',
            }}
          >
            <input
              type="checkbox"
              checked={rule.isJump}
              onChange={(e) => onChange({ ...rule, isJump: e.target.checked })}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {rule.isJump && (
              <span className="absolute inset-0 flex items-center justify-center text-[0.6rem] text-black font-bold">
                ✓
              </span>
            )}
          </div>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Jump over pieces
          </span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer group">
          <div
            className="relative w-5 h-5 rounded border transition-colors"
            style={{
              borderColor: rule.firstMoveOnly ? 'var(--gold)' : 'var(--border-medium)',
              background: rule.firstMoveOnly ? 'var(--gold)' : 'transparent',
            }}
          >
            <input
              type="checkbox"
              checked={rule.firstMoveOnly}
              onChange={(e) => onChange({ ...rule, firstMoveOnly: e.target.checked })}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {rule.firstMoveOnly && (
              <span className="absolute inset-0 flex items-center justify-center text-[0.6rem] text-black font-bold">
                ✓
              </span>
            )}
          </div>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            First move only
          </span>
        </label>
      </div>

      <button
        onClick={onDelete}
        className="text-sm font-semibold transition-colors hover:text-[var(--electric)]"
        style={{ color: 'var(--text-muted)' }}
      >
        Remove this rule
      </button>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-sm font-semibold block mb-2" style={{ color: 'var(--text-muted)' }}>
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-3 rounded-lg text-sm outline-none transition-colors"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        {children}
      </select>
    </div>
  );
}
