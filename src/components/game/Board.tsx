import { Square } from './Square.tsx';
import { useGameStore } from '../../stores/game-store.ts';
import type { MoveRecord } from '../../types/index.ts';

export function Board() {
  const gameState = useGameStore((s) => s.gameState);
  const config = useGameStore((s) => s.config);
  const selectedPosition = useGameStore((s) => s.selectedPosition);
  const legalMoves = useGameStore((s) => s.legalMoves);
  const selectSquare = useGameStore((s) => s.selectSquare);

  if (!gameState || !config) return null;

  const { board } = gameState;
  const { rows, cols } = config.boardConfig;

  const lastMove: MoveRecord | undefined = gameState.moveHistory[gameState.moveHistory.length - 1];

  const rowIndices = Array.from({ length: rows }, (_, i) => rows - 1 - i);

  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: `1.4rem repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr) 1.4rem`,
        width: `min(${cols * 5 + 1.4}rem, calc(90vw - 2rem), calc(80vh - 6rem))`,
        aspectRatio: `${cols + 0.28} / ${rows + 0.28}`,
        filter: 'drop-shadow(0 0 40px var(--gold-glow)) drop-shadow(0 12px 40px rgba(0,0,0,0.4))',
      }}
    >
      {rowIndices.map((row) => (
        <>
          {/* Row label */}
          <div
            key={`label-${row}`}
            className="flex items-center justify-center text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            {row + 1}
          </div>

          {/* Squares for this row */}
          {Array.from({ length: cols }, (_, col) => {
            const cell = board[row]?.[col] ?? null;
            const isLight = (row + col) % 2 === 1;
            const isSelected = selectedPosition?.row === row && selectedPosition?.col === col;
            const legalMove = legalMoves.find((m) => m.row === row && m.col === col);

            const isTopLeft = row === rows - 1 && col === 0;
            const isTopRight = row === rows - 1 && col === cols - 1;
            const isBottomLeft = row === 0 && col === 0;
            const isBottomRight = row === 0 && col === cols - 1;
            const borderRadius =
              [
                isTopLeft ? '0.5rem 0 0 0' : '',
                isTopRight ? '0 0.5rem 0 0' : '',
                isBottomLeft ? '0 0 0 0.5rem' : '',
                isBottomRight ? '0 0 0.5rem 0' : '',
              ].find(Boolean) || undefined;

            return (
              <Square
                key={`${row}-${col}`}
                cell={cell}
                row={row}
                col={col}
                isLight={isLight}
                isSelected={isSelected}
                isLegalMove={!!legalMove}
                isCapture={legalMove?.isCapture ?? false}
                isLastMoveFrom={lastMove?.from.row === row && lastMove?.from.col === col}
                isLastMoveTo={lastMove?.to.row === row && lastMove?.to.col === col}
                onClick={() => selectSquare({ row, col })}
                style={{ borderRadius }}
              />
            );
          })}
        </>
      ))}

      {/* Bottom-left empty cell */}
      <div />

      {/* Column labels */}
      {Array.from({ length: cols }, (_, col) => (
        <div
          key={`col-${col}`}
          className="flex items-center justify-center text-xs"
          style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
        >
          {String.fromCharCode(97 + col)}
        </div>
      ))}
    </div>
  );
}
