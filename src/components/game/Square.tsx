import { AnimatePresence, motion } from 'framer-motion';
import { Piece } from './Piece.tsx';
import type { Cell } from '../../types/index.ts';

interface SquareProps {
  cell: Cell;
  row: number;
  col: number;
  isLight: boolean;
  isSelected: boolean;
  isLegalMove: boolean;
  isCapture: boolean;
  isLastMoveFrom: boolean;
  isLastMoveTo: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
}

export function Square({
  cell,
  isLight,
  isSelected,
  isLegalMove,
  isCapture,
  isLastMoveFrom,
  isLastMoveTo,
  onClick,
  style,
}: SquareProps) {
  let bg: string;
  if (isSelected) {
    bg = 'var(--board-selected)';
  } else if (isLastMoveFrom || isLastMoveTo) {
    bg = isLight ? 'var(--board-last-move-light)' : 'var(--board-last-move-dark)';
  } else {
    bg = isLight ? 'var(--board-light)' : 'var(--board-dark)';
  }

  return (
    <button
      className="relative flex items-center justify-center aspect-square transition-colors duration-100 cursor-pointer overflow-hidden"
      onClick={onClick}
      style={{ background: bg, ...style }}
    >
      <AnimatePresence mode="popLayout">
        {cell && (
          <motion.div
            key={cell.id}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25, duration: 0.15 }}
            className="flex items-center justify-center"
          >
            <Piece typeId={cell.typeId} color={cell.color} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legal move dot */}
      {isLegalMove && !isCapture && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div className="w-[26%] h-[26%] rounded-full" style={{ background: 'rgba(0,0,0,0.25)' }} />
        </motion.div>
      )}

      {/* Capture ring */}
      {isLegalMove && isCapture && (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-[5%] rounded-full" style={{ border: '3px solid rgba(0,0,0,0.3)' }} />
        </motion.div>
      )}
    </button>
  );
}
