import type { GameConfig } from '../types/index.ts';
import type { PieceType } from '../types/index.ts';
import type { MovementRule } from '../types/index.ts';
import type { Board } from '../types/index.ts';
import type { PieceInstance } from '../types/index.ts';
import { createEmptyBoard } from './board-utils.ts';

// Helper to create movement rules concisely
function rule(dRow: number, dCol: number, opts: Partial<Omit<MovementRule, 'vector'>> = {}): MovementRule {
  return {
    vector: { dRow, dCol },
    maxRepeat: opts.maxRepeat ?? 1,
    capability: opts.capability ?? 'both',
    isJump: opts.isJump ?? false,
    symmetry: opts.symmetry ?? 'none',
    firstMoveOnly: opts.firstMoveOnly ?? false,
    direction: opts.direction ?? 'any',
  };
}

let pieceIdCounter = 0;
function makePiece(typeId: string, color: 'white' | 'black'): PieceInstance {
  return { id: `${color}-${typeId}-${pieceIdCounter++}`, typeId, color, hasMoved: false };
}

// Standard piece type definitions
const king: PieceType = {
  id: 'king',
  name: 'King',
  symbol: '♚',
  isTargetPiece: true,
  movementRules: [
    rule(1, 0, { symmetry: 'mirror-both' }), // vertical
    rule(0, 1, { symmetry: 'mirror-both' }), // horizontal
    rule(1, 1, { symmetry: 'mirror-both' }), // diagonal
  ],
};

const queen: PieceType = {
  id: 'queen',
  name: 'Queen',
  symbol: '♛',
  isTargetPiece: false,
  movementRules: [
    rule(1, 0, { maxRepeat: Infinity, symmetry: 'mirror-both' }), // vertical sliding
    rule(0, 1, { maxRepeat: Infinity, symmetry: 'mirror-both' }), // horizontal sliding
    rule(1, 1, { maxRepeat: Infinity, symmetry: 'mirror-both' }), // diagonal sliding
  ],
};

const rook: PieceType = {
  id: 'rook',
  name: 'Rook',
  symbol: '♜',
  isTargetPiece: false,
  movementRules: [
    rule(1, 0, { maxRepeat: Infinity, symmetry: 'mirror-both' }),
    rule(0, 1, { maxRepeat: Infinity, symmetry: 'mirror-both' }),
  ],
};

const bishop: PieceType = {
  id: 'bishop',
  name: 'Bishop',
  symbol: '♝',
  isTargetPiece: false,
  movementRules: [rule(1, 1, { maxRepeat: Infinity, symmetry: 'mirror-both' })],
};

const knight: PieceType = {
  id: 'knight',
  name: 'Knight',
  symbol: '♞',
  isTargetPiece: false,
  movementRules: [rule(2, 1, { isJump: true, symmetry: 'full' })],
};

const pawn: PieceType = {
  id: 'pawn',
  name: 'Pawn',
  symbol: '♟',
  isTargetPiece: false,
  movementRules: [
    // Single step forward (move only)
    rule(1, 0, { capability: 'move', direction: 'forward', symmetry: 'none' }),
    // Double step on first move (move only) - maxRepeat:2 so it slides through the intermediate square
    rule(1, 0, { maxRepeat: 2, capability: 'move', direction: 'forward', symmetry: 'none', firstMoveOnly: true }),
    // Diagonal capture
    rule(1, 1, { capability: 'capture', direction: 'forward', symmetry: 'mirror-col' }),
  ],
};

const standardPieceTypes: PieceType[] = [king, queen, rook, bishop, knight, pawn];

function createStandardBoard(): Board {
  pieceIdCounter = 0;
  const board = createEmptyBoard({ rows: 8, cols: 8 });

  // Back rank order
  const backRank = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

  for (let col = 0; col < 8; col++) {
    // White back rank (row 0)
    board[0]![col] = makePiece(backRank[col]!, 'white');
    // White pawns (row 1)
    board[1]![col] = makePiece('pawn', 'white');
    // Black pawns (row 6)
    board[6]![col] = makePiece('pawn', 'black');
    // Black back rank (row 7)
    board[7]![col] = makePiece(backRank[col]!, 'black');
  }

  return board;
}

export function getStandardChessConfig(): GameConfig {
  return {
    boardConfig: { rows: 8, cols: 8 },
    pieceTypes: standardPieceTypes,
    initialBoard: createStandardBoard(),
  };
}

export function getMiniChessConfig(): GameConfig {
  pieceIdCounter = 0;
  const board = createEmptyBoard({ rows: 5, cols: 5 });
  const backRank = ['rook', 'knight', 'bishop', 'queen', 'king'];

  for (let col = 0; col < 5; col++) {
    board[0]![col] = makePiece(backRank[col]!, 'white');
    board[1]![col] = makePiece('pawn', 'white');
    board[3]![col] = makePiece('pawn', 'black');
    board[4]![col] = makePiece(backRank[col]!, 'black');
  }

  return {
    boardConfig: { rows: 5, cols: 5 },
    pieceTypes: standardPieceTypes,
    initialBoard: board,
  };
}

export function getBlankConfig(rows = 8, cols = 8): GameConfig {
  return {
    boardConfig: { rows, cols },
    pieceTypes: standardPieceTypes,
    initialBoard: createEmptyBoard({ rows, cols }),
  };
}
