import type { Board, BoardConfig, Position } from '../types/index.ts';
import type { MoveVector, MovementRule, ResolvedMove } from '../types/index.ts';
import type { PieceType, PlayerColor } from '../types/index.ts';
import { isInBounds, getCell } from './board-utils.ts';
import { expandRule } from './movement-rules.ts';

/**
 * Compute all legal moves for a piece at the given position.
 */
export function getLegalMoves(
  board: Board,
  config: BoardConfig,
  pos: Position,
  pieceTypes: PieceType[],
): ResolvedMove[] {
  const piece = getCell(board, pos);
  if (!piece) return [];

  const pieceType = pieceTypes.find((pt) => pt.id === piece.typeId);
  if (!pieceType) return [];

  const isWhite = piece.color === 'white';
  const moves: ResolvedMove[] = [];

  for (const rule of pieceType.movementRules) {
    if (rule.firstMoveOnly && piece.hasMoved) continue;

    const { vectors } = expandRule(rule, isWhite);

    for (const vector of vectors) {
      const ruleMoves = resolveVector(board, config, pos, vector, rule, piece.color);
      moves.push(...ruleMoves);
    }
  }

  return deduplicateMoves(moves);
}

function resolveVector(
  board: Board,
  config: BoardConfig,
  from: Position,
  vector: MoveVector,
  rule: MovementRule,
  color: PlayerColor,
): ResolvedMove[] {
  const moves: ResolvedMove[] = [];
  const maxSteps = rule.maxRepeat === Infinity ? Math.max(config.rows, config.cols) : rule.maxRepeat;

  for (let step = 1; step <= maxSteps; step++) {
    const target: Position = {
      row: from.row + vector.dRow * step,
      col: from.col + vector.dCol * step,
    };

    if (!isInBounds(target, config)) break;

    const targetCell = getCell(board, target);

    if (targetCell === null) {
      // Empty square
      if (rule.capability === 'move' || rule.capability === 'both') {
        moves.push({ row: target.row, col: target.col, isCapture: false });
      }
      // For capture-only rules, keep sliding but can't land here
      if (rule.capability === 'capture') {
        if (!rule.isJump) continue; // slide through for non-jump capture-only
        // Jump pieces can keep going
      }
    } else if (targetCell.color !== color) {
      // Enemy piece
      if (rule.capability === 'capture' || rule.capability === 'both') {
        moves.push({ row: target.row, col: target.col, isCapture: true });
      }
      if (!rule.isJump) break; // blocked by piece (unless jumping)
    } else {
      // Friendly piece
      if (!rule.isJump) break; // blocked
      // Jumpers skip over friendly pieces but can't land on them
    }

    // Non-jumping, non-capture-only pieces stop sliding after hitting something
    if (!rule.isJump && targetCell !== null && rule.capability !== 'capture') {
      break;
    }
  }

  return moves;
}

function deduplicateMoves(moves: ResolvedMove[]): ResolvedMove[] {
  const seen = new Set<string>();
  return moves.filter((m) => {
    const key = `${m.row},${m.col}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
