import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useConfigStore } from '../../stores/config-store.ts';
import { useUIStore } from '../../stores/ui-store.ts';
import { MovementRuleEditor } from './MovementRuleEditor.tsx';
import type { PieceType, MovementRule } from '../../types/index.ts';
import { getNextCustomSymbol, symbolCategories } from '../../utils/symbols.ts';

export function PieceEditor() {
  const config = useConfigStore((s) => s.config);
  const updatePieceType = useConfigStore((s) => s.updatePieceType);
  const addPieceType = useConfigStore((s) => s.addPieceType);
  const removePieceType = useConfigStore((s) => s.removePieceType);
  const editingPieceId = useUIStore((s) => s.editingPieceId);
  const setEditingPieceId = useUIStore((s) => s.setEditingPieceId);
  const editingPiece = config.pieceTypes.find((pt) => pt.id === editingPieceId);

  const handleAddPiece = () => {
    const id = `custom-${Date.now()}`;
    const symbol = getNextCustomSymbol(config.pieceTypes.map((pt) => pt.symbol));
    const newPiece: PieceType = { id, name: 'New Piece', symbol, isTargetPiece: false, movementRules: [] };
    addPieceType(newPiece);
    setEditingPieceId(id);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Piece Arsenal
          </h3>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
            Define your army's capabilities.
          </p>
        </div>
        <button
          onClick={handleAddPiece}
          className="px-6 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all duration-200 hover:scale-[1.02]"
          style={{ background: 'var(--gold-glow)', color: 'var(--gold)', border: '1px solid var(--gold-dim)' }}
        >
          + New Piece
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {config.pieceTypes.map((pt) => {
          const active = pt.id === editingPieceId;
          return (
            <button
              key={pt.id}
              onClick={() => setEditingPieceId(active ? null : pt.id)}
              className="relative flex items-center gap-4 p-5 rounded-xl transition-all duration-200 text-left hover:scale-[1.01]"
              style={{
                background: active ? 'var(--gold-glow)' : 'var(--bg-card)',
                border: active ? '1px solid var(--gold-dim)' : '1px solid var(--border-subtle)',
                boxShadow: active ? '0 0 20px var(--gold-glow)' : 'none',
              }}
            >
              <span className="text-3xl">{pt.symbol}</span>
              <div>
                <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {pt.name}
                </div>
                <div className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {pt.movementRules.length} rule{pt.movementRules.length !== 1 ? 's' : ''}
                  {pt.isTargetPiece && <span style={{ color: 'var(--gold)' }}> · target</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {editingPiece && (
          <motion.div
            key={editingPiece.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <PieceDetailEditor
              piece={editingPiece}
              onUpdate={(u) => updatePieceType(editingPiece.id, u)}
              onDelete={() => {
                removePieceType(editingPiece.id);
                setEditingPieceId(null);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PieceDetailEditor({
  piece,
  onUpdate,
  onDelete,
}: {
  piece: PieceType;
  onUpdate: (u: Partial<PieceType>) => void;
  onDelete: () => void;
}) {
  const [editingRuleIndex, setEditingRuleIndex] = useState<number | null>(null);

  const handleAddRule = () => {
    const newRule: MovementRule = {
      vector: { dRow: 1, dCol: 0 },
      maxRepeat: 1,
      capability: 'both',
      isJump: false,
      symmetry: 'mirror-both',
      firstMoveOnly: false,
      direction: 'any',
    };
    onUpdate({ movementRules: [...piece.movementRules, newRule] });
    setEditingRuleIndex(piece.movementRules.length);
  };

  const handleUpdateRule = (i: number, r: MovementRule) => {
    const n = [...piece.movementRules];
    n[i] = r;
    onUpdate({ movementRules: n });
  };
  const handleDeleteRule = (i: number) => {
    onUpdate({ movementRules: piece.movementRules.filter((_, j) => j !== i) });
    setEditingRuleIndex(null);
  };

  return (
    <div className="glass-card rounded-xl p-8 space-y-6" style={{ boxShadow: '0 0 30px var(--gold-glow)' }}>
      <div className="flex items-center justify-between">
        <h4 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Editing: {piece.name}
        </h4>
        <button
          onClick={onDelete}
          className="text-sm font-semibold transition-colors hover:text-[var(--electric)]"
          style={{ color: 'var(--text-muted)' }}
        >
          Delete Piece
        </button>
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-5 items-end">
        <div>
          <label className="text-sm font-semibold block mb-2" style={{ color: 'var(--text-muted)' }}>
            Name
          </label>
          <input
            type="text"
            value={piece.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className="w-full px-5 py-3 rounded-lg outline-none transition-colors text-sm"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
        <SymbolPicker value={piece.symbol} onChange={(s) => onUpdate({ symbol: s })} />
      </div>

      <label className="flex items-center gap-3 cursor-pointer group">
        <div
          className="relative w-5 h-5 rounded border transition-colors"
          style={{
            borderColor: piece.isTargetPiece ? 'var(--gold)' : 'var(--border-medium)',
            background: piece.isTargetPiece ? 'var(--gold)' : 'transparent',
          }}
        >
          <input
            type="checkbox"
            checked={piece.isTargetPiece}
            onChange={(e) => onUpdate({ isTargetPiece: e.target.checked })}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          {piece.isTargetPiece && (
            <span className="absolute inset-0 flex items-center justify-center text-[0.6rem] text-black font-bold">
              ✓
            </span>
          )}
        </div>
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Target piece — capture to win
        </span>
      </label>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
            Movement Rules
          </span>
          <button
            onClick={handleAddRule}
            className="text-sm font-bold transition-colors"
            style={{ color: 'var(--gold)' }}
          >
            + Add Rule
          </button>
        </div>

        {piece.movementRules.map((rule, i) => (
          <div key={i}>
            <button
              onClick={() => setEditingRuleIndex(editingRuleIndex === i ? null : i)}
              className="w-full text-left px-5 py-4 rounded-lg text-sm transition-all duration-200"
              style={{
                background: editingRuleIndex === i ? 'var(--gold-glow)' : 'var(--bg-surface)',
                border: editingRuleIndex === i ? '1px solid var(--gold-dim)' : '1px solid var(--border-subtle)',
              }}
            >
              <span style={{ color: 'var(--gold)' }}>
                ({rule.vector.dRow},{rule.vector.dCol})
              </span>
              <span className="ml-3" style={{ color: 'var(--text-muted)' }}>
                {rule.maxRepeat === Infinity ? 'slide' : `${rule.maxRepeat}×`}
                {' · '}
                {rule.capability}
                {rule.isJump ? ' · jump' : ''}
                {rule.symmetry !== 'none' ? ` · ${rule.symmetry}` : ''}
                {rule.direction !== 'any' ? ` · ${rule.direction}` : ''}
                {rule.firstMoveOnly ? ' · first' : ''}
              </span>
            </button>
            {editingRuleIndex === i && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3 overflow-hidden"
              >
                <MovementRuleEditor
                  rule={rule}
                  onChange={(u) => handleUpdateRule(i, u)}
                  onDelete={() => handleDeleteRule(i)}
                />
              </motion.div>
            )}
          </div>
        ))}

        {piece.movementRules.length === 0 && (
          <div
            className="text-sm text-center py-8 rounded-xl border border-dashed"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            No rules defined. This piece cannot move.
          </div>
        )}
      </div>
    </div>
  );
}

function SymbolPicker({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <label className="text-sm font-semibold block mb-2" style={{ color: 'var(--text-muted)' }}>
        Symbol
      </label>
      <button
        onClick={() => setOpen(!open)}
        className="w-16 h-[46px] rounded-lg text-2xl flex items-center justify-center transition-all hover:scale-105"
        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
      >
        {value}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full right-0 mt-2 z-50 rounded-xl p-5 w-[360px] max-h-[400px] overflow-y-auto glass-card"
              style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
            >
              {symbolCategories.map((cat) => (
                <div key={cat.label} className="mb-4">
                  <div
                    className="text-xs font-bold uppercase tracking-wider mb-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {cat.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.symbols.map((sym) => (
                      <button
                        key={sym}
                        onClick={() => {
                          onChange(sym);
                          setOpen(false);
                        }}
                        className="w-10 h-10 rounded-lg text-lg flex items-center justify-center transition-all hover:scale-110"
                        style={{
                          background: sym === value ? 'var(--gold-glow)' : 'var(--bg-surface)',
                          border: sym === value ? '1px solid var(--gold)' : '1px solid transparent',
                        }}
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
