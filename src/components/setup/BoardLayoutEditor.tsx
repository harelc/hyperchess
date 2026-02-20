import { useState, type DragEvent } from 'react';
import { useConfigStore } from '../../stores/config-store.ts';
import { Piece } from '../game/Piece.tsx';
import type { PieceInstance, PlayerColor } from '../../types/index.ts';

let layoutPieceCounter = 0;

export function BoardLayoutEditor() {
  const config = useConfigStore((s) => s.config);
  const setInitialBoard = useConfigStore((s) => s.setInitialBoard);
  const { boardConfig, pieceTypes, initialBoard } = config;
  const [selectedPalette, setSelectedPalette] = useState<{
    typeId: string;
    color: PlayerColor;
  } | null>(null);
  const [eraseMode, setEraseMode] = useState(false);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const placePiece = (row: number, col: number, typeId: string, color: PlayerColor) => {
    const piece: PieceInstance = {
      id: `layout-${color}-${typeId}-${layoutPieceCounter++}`,
      typeId,
      color,
      hasMoved: false,
    };
    const newBoard = initialBoard.map((r) => [...r]);
    newBoard[row]![col] = piece;
    setInitialBoard(newBoard);
  };

  const handleCellClick = (row: number, col: number) => {
    if (eraseMode) {
      const newBoard = initialBoard.map((r) => [...r]);
      newBoard[row]![col] = null;
      setInitialBoard(newBoard);
      return;
    }
    if (!selectedPalette) return;
    placePiece(row, col, selectedPalette.typeId, selectedPalette.color);
  };

  const handleDragStart = (e: DragEvent, typeId: string, color: PlayerColor) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ typeId, color }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e: DragEvent, row: number, col: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOver(`${row},${col}`);
  };

  const handleDragLeave = () => {
    setDragOver(null);
  };

  const handleDrop = (e: DragEvent, row: number, col: number) => {
    e.preventDefault();
    setDragOver(null);
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.typeId && data.color) {
        placePiece(row, col, data.typeId, data.color);
      }
    } catch {
      /* ignore */
    }
  };

  const handleMirror = () => {
    const newBoard = initialBoard.map((r) => [...r]);
    for (let row = 0; row < Math.floor(boardConfig.rows / 2); row++) {
      const mirrorRow = boardConfig.rows - 1 - row;
      for (let col = 0; col < boardConfig.cols; col++) {
        const piece = newBoard[row]![col];
        if (piece) {
          newBoard[mirrorRow]![col] = {
            id: `layout-mirror-${layoutPieceCounter++}`,
            typeId: piece.typeId,
            color: piece.color === 'white' ? 'black' : 'white',
            hasMoved: false,
          };
        }
      }
    }
    setInitialBoard(newBoard);
  };

  const handleClear = () => {
    const newBoard = Array.from({ length: boardConfig.rows }, () => Array(boardConfig.cols).fill(null));
    setInitialBoard(newBoard);
  };

  const rowIndices = Array.from({ length: boardConfig.rows }, (_, i) => boardConfig.rows - 1 - i);

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
          Battle Formation
        </h3>
        <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
          Drag pieces from the palette onto the board, or click to select then click to place.
        </p>
      </div>

      <div className="flex gap-10 items-start flex-wrap">
        {/* Piece palette */}
        <div className="space-y-5 min-w-[240px]">
          <div className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
            Piece Palette
          </div>
          {(['black', 'white'] as const).map((color) => (
            <div key={color} className="space-y-3">
              <div className="text-sm font-semibold capitalize" style={{ color: 'var(--text-secondary)' }}>
                {color}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {pieceTypes.map((pt) => {
                  const isSelected = selectedPalette?.typeId === pt.id && selectedPalette?.color === color;
                  return (
                    <button
                      key={`${color}-${pt.id}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, pt.id, color)}
                      onClick={() => {
                        setEraseMode(false);
                        setSelectedPalette(isSelected ? null : { typeId: pt.id, color });
                      }}
                      className="w-16 h-16 flex flex-col items-center justify-center rounded-xl transition-all cursor-grab active:cursor-grabbing hover:scale-[1.03]"
                      style={{
                        background: isSelected ? 'var(--gold-glow)' : color === 'black' ? '#c8bfb4' : 'var(--bg-card)',
                        border: isSelected ? '2px solid var(--gold-dim)' : '2px solid var(--border-subtle)',
                        boxShadow: isSelected ? '0 0 12px var(--gold-glow)' : 'none',
                      }}
                      title={`${color} ${pt.name} — drag or click`}
                    >
                      <Piece typeId={pt.id} color={color} />
                      <span className="text-[0.6rem] leading-none mt-1" style={{ color: 'var(--text-muted)' }}>
                        {pt.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap gap-2.5 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <button
              onClick={() => {
                setEraseMode(!eraseMode);
                setSelectedPalette(null);
              }}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: eraseMode ? 'rgba(232, 82, 63, 0.15)' : 'var(--bg-card)',
                border: eraseMode ? '1px solid var(--electric)' : '1px solid var(--border-subtle)',
                color: eraseMode ? 'var(--electric)' : 'var(--text-secondary)',
              }}
            >
              Eraser
            </button>
            <button
              onClick={handleMirror}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:scale-[1.02]"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
              title="Copy bottom half to top with swapped colors"
            >
              Mirror ↕
            </button>
            <button
              onClick={handleClear}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:scale-[1.02]"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Board */}
        <div className="flex-1 flex justify-center">
          <div
            className="grid rounded-xl overflow-hidden"
            style={{
              gridTemplateColumns: `repeat(${boardConfig.cols}, 1fr)`,
              width: `min(${boardConfig.cols * 3.5}rem, 100%, 38rem)`,
              aspectRatio: `${boardConfig.cols} / ${boardConfig.rows}`,
              boxShadow: '0 0 40px var(--gold-glow), 0 12px 40px rgba(0,0,0,0.4)',
              border: '2px solid var(--border-medium)',
            }}
          >
            {rowIndices.map((row) =>
              Array.from({ length: boardConfig.cols }, (_, col) => {
                const cell = initialBoard[row]?.[col] ?? null;
                const isLight = (row + col) % 2 === 1;
                const isDragTarget = dragOver === `${row},${col}`;

                return (
                  <button
                    key={`${row}-${col}`}
                    onClick={() => handleCellClick(row, col)}
                    onDragOver={(e) => handleDragOver(e, row, col)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, row, col)}
                    className="aspect-square flex items-center justify-center cursor-pointer transition-all"
                    style={{
                      background: isDragTarget
                        ? 'var(--gold-glow-strong)'
                        : isLight
                          ? 'var(--board-light)'
                          : 'var(--board-dark)',
                      outline: isDragTarget ? '2px solid var(--gold)' : 'none',
                      outlineOffset: '-2px',
                    }}
                  >
                    {cell && <Piece typeId={cell.typeId} color={cell.color} />}
                  </button>
                );
              }),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
