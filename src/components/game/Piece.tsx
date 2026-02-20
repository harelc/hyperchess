import { motion } from 'framer-motion';
import { getPieceSymbol } from '../../utils/symbols.ts';
import { useConfigStore } from '../../stores/config-store.ts';
import type { PlayerColor } from '../../types/index.ts';

// Standard chess symbols respond to CSS color
const colorableSymbols = new Set(['♔', '♕', '♖', '♗', '♘', '♙', '♚', '♛', '♜', '♝', '♞', '♟']);

interface PieceProps {
  typeId: string;
  color: PlayerColor;
  animate?: boolean;
  size?: 'sm' | 'md';
}

export function Piece({ typeId, color, animate = false, size = 'md' }: PieceProps) {
  const pieceType = useConfigStore((s) => s.config.pieceTypes.find((pt) => pt.id === typeId));
  const symbol = pieceType?.symbol ?? getPieceSymbol(typeId);
  const isColorable = colorableSymbols.has(symbol);

  const fontSize = size === 'sm' ? 'clamp(0.8rem, 2.5vmin, 1.4rem)' : 'clamp(1.2rem, 4vmin, 2.8rem)';
  const baseSize = size === 'sm' ? '1.8rem' : '2.8rem';

  return (
    <motion.div
      className="relative flex items-center justify-center"
      initial={animate ? { scale: 0.5, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20, duration: 0.2 }}
    >
      {/* Colored base for non-colorable symbols (emoji, etc.) */}
      {!isColorable && (
        <div
          className="absolute rounded-full"
          style={{
            width: baseSize,
            height: baseSize,
            background:
              color === 'white'
                ? 'radial-gradient(circle, rgba(245,240,232,0.95) 0%, rgba(200,190,175,0.8) 100%)'
                : 'radial-gradient(circle, rgba(40,30,20,0.85) 0%, rgba(20,15,10,0.7) 100%)',
            boxShadow:
              color === 'white'
                ? '0 1px 3px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)'
                : '0 1px 3px rgba(0,0,0,0.4)',
            border: color === 'white' ? '1.5px solid rgba(0,0,0,0.15)' : '1.5px solid rgba(255,255,255,0.1)',
          }}
        />
      )}

      <span
        className="select-none leading-none relative"
        style={{
          fontSize,
          ...(isColorable
            ? {
                color: color === 'white' ? '#fff' : '#1a1512',
                textShadow:
                  color === 'white'
                    ? '0 1px 3px rgba(0,0,0,0.5), 0 0 1px rgba(0,0,0,0.7)'
                    : '0 1px 2px rgba(0,0,0,0.2)',
              }
            : {}),
        }}
      >
        {symbol}
      </span>
    </motion.div>
  );
}
