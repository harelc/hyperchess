import { describe, it, expect } from 'vitest';
import { getLegalMoves } from '../movement-resolver.ts';
import { getStandardChessConfig } from '../presets.ts';
import type { BoardConfig } from '../../types/index.ts';

const config = getStandardChessConfig();
const { boardConfig, pieceTypes, initialBoard: board } = config;

function movePositions(row: number, col: number) {
  return getLegalMoves(board, boardConfig, { row, col }, pieceTypes).map((m) => ({ row: m.row, col: m.col }));
}

describe('standard chess initial position', () => {
  it('white pawn e2 has 2 moves (e3, e4)', () => {
    const moves = movePositions(1, 4); // e2
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ row: 2, col: 4 }); // e3
    expect(moves).toContainEqual({ row: 3, col: 4 }); // e4
  });

  it('white pawn a2 has 2 moves', () => {
    const moves = movePositions(1, 0);
    expect(moves).toHaveLength(2);
  });

  it('black pawn e7 has 2 moves (e6, e5)', () => {
    const moves = movePositions(6, 4);
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ row: 5, col: 4 }); // e6
    expect(moves).toContainEqual({ row: 4, col: 4 }); // e5
  });

  it('white knight b1 has 2 moves (a3, c3)', () => {
    const moves = movePositions(0, 1);
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ row: 2, col: 0 }); // a3
    expect(moves).toContainEqual({ row: 2, col: 2 }); // c3
  });

  it('white knight g1 has 2 moves (f3, h3)', () => {
    const moves = movePositions(0, 6);
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ row: 2, col: 5 }); // f3
    expect(moves).toContainEqual({ row: 2, col: 7 }); // h3
  });

  it('white rook a1 has 0 moves (blocked)', () => {
    const moves = movePositions(0, 0);
    expect(moves).toHaveLength(0);
  });

  it('white bishop c1 has 0 moves (blocked)', () => {
    const moves = movePositions(0, 2);
    expect(moves).toHaveLength(0);
  });

  it('white queen d1 has 0 moves (blocked)', () => {
    const moves = movePositions(0, 3);
    expect(moves).toHaveLength(0);
  });

  it('white king e1 has 0 moves (blocked)', () => {
    const moves = movePositions(0, 4);
    expect(moves).toHaveLength(0);
  });
});

describe('pawn captures', () => {
  it('pawn can capture diagonally', () => {
    // Set up a position where white pawn can capture
    const testBoard = board.map((row) => [...row]);
    // Place a black pawn at d3 (row 2, col 3) in front-diagonal of e2 pawn
    testBoard[2]![3] = { id: 'bp-test', typeId: 'pawn', color: 'black', hasMoved: true };

    const moves = getLegalMoves(testBoard, boardConfig, { row: 1, col: 4 }, pieceTypes);
    expect(moves).toContainEqual({ row: 2, col: 3, isCapture: true }); // capture
    expect(moves).toContainEqual({ row: 2, col: 4, isCapture: false }); // e3
    expect(moves).toContainEqual({ row: 3, col: 4, isCapture: false }); // e4
  });

  it('pawn double move is blocked by piece on intermediate square', () => {
    const testBoard = board.map((row) => [...row]);
    // Place a piece on e3 (row 2, col 4) blocking e2 pawn
    testBoard[2]![4] = { id: 'bp-block', typeId: 'pawn', color: 'black', hasMoved: true };

    const moves = getLegalMoves(testBoard, boardConfig, { row: 1, col: 4 }, pieceTypes);
    // Can't move forward at all - blocked
    const forwardMoves = moves.filter((m) => m.col === 4);
    expect(forwardMoves).toHaveLength(0);
  });

  it('pawn cannot move diagonally without capture', () => {
    const moves = getLegalMoves(board, boardConfig, { row: 1, col: 4 }, pieceTypes);
    const diagonalMoves = moves.filter((m) => m.col !== 4);
    expect(diagonalMoves).toHaveLength(0);
  });
});

describe('sliding pieces', () => {
  it('rook on open board slides correctly', () => {
    // Empty board with just a rook
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[3]![3] = { id: 'wr-test', typeId: 'rook', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 3, col: 3 }, pieceTypes);
    // Rook on d4: 7 horizontal + 7 vertical = 14 squares
    expect(moves).toHaveLength(14);
  });

  it('bishop on open board slides correctly', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[3]![3] = { id: 'wb-test', typeId: 'bishop', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 3, col: 3 }, pieceTypes);
    // Bishop on d4: diagonals reach various edges
    expect(moves).toHaveLength(13);
  });

  it('queen on open board has rook + bishop moves', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[3]![3] = { id: 'wq-test', typeId: 'queen', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 3, col: 3 }, pieceTypes);
    expect(moves).toHaveLength(27); // 14 (rook) + 13 (bishop)
  });

  it('rook is blocked by friendly piece', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[3]![3] = { id: 'wr-test', typeId: 'rook', color: 'white', hasMoved: false };
    emptyBoard[3]![5] = { id: 'wp-test', typeId: 'pawn', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 3, col: 3 }, pieceTypes);
    // Can't go to col 5,6,7 rightward. Can go to col 4. Still has full left, up, down
    // Right: col 4 (1 move)
    // Left: col 0,1,2 (3 moves)
    // Up: row 4,5,6,7 (4 moves)
    // Down: row 0,1,2 (3 moves)
    expect(moves).toHaveLength(11);
  });

  it('rook can capture enemy piece but stops', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[3]![3] = { id: 'wr-test', typeId: 'rook', color: 'white', hasMoved: false };
    emptyBoard[3]![5] = { id: 'bp-test', typeId: 'pawn', color: 'black', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 3, col: 3 }, pieceTypes);
    // Right: col 4, col 5 (capture) (2 moves)
    // Left: col 0,1,2 (3 moves)
    // Up: row 4,5,6,7 (4 moves)
    // Down: row 0,1,2 (3 moves)
    expect(moves).toHaveLength(12);
    const captureMoves = moves.filter((m) => m.isCapture);
    expect(captureMoves).toHaveLength(1);
    expect(captureMoves[0]).toEqual({ row: 3, col: 5, isCapture: true });
  });
});

describe('knight movement', () => {
  it('knight in center has 8 moves', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[3]![3] = { id: 'wn-test', typeId: 'knight', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 3, col: 3 }, pieceTypes);
    expect(moves).toHaveLength(8);
  });

  it('knight in corner has 2 moves', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[0]![0] = { id: 'wn-test', typeId: 'knight', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 0, col: 0 }, pieceTypes);
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ row: 2, col: 1, isCapture: false });
    expect(moves).toContainEqual({ row: 1, col: 2, isCapture: false });
  });
});

describe('king movement', () => {
  it('king in center has 8 moves', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[3]![3] = { id: 'wk-test', typeId: 'king', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 3, col: 3 }, pieceTypes);
    expect(moves).toHaveLength(8);
  });

  it('king in corner has 3 moves', () => {
    const emptyBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    emptyBoard[0]![0] = { id: 'wk-test', typeId: 'king', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, boardConfig, { row: 0, col: 0 }, pieceTypes);
    expect(moves).toHaveLength(3);
  });
});

describe('custom board sizes', () => {
  it('works on a 4x4 board', () => {
    const smallConfig: BoardConfig = { rows: 4, cols: 4 };
    const emptyBoard = Array.from({ length: 4 }, () => Array(4).fill(null));
    emptyBoard[1]![1] = { id: 'wq-test', typeId: 'queen', color: 'white', hasMoved: false };

    const moves = getLegalMoves(emptyBoard, smallConfig, { row: 1, col: 1 }, pieceTypes);
    // Queen at b2 on 4x4: various diagonal and orthogonal moves
    expect(moves.length).toBeGreaterThan(0);
    // All moves should be in bounds
    for (const move of moves) {
      expect(move.row).toBeGreaterThanOrEqual(0);
      expect(move.row).toBeLessThan(4);
      expect(move.col).toBeGreaterThanOrEqual(0);
      expect(move.col).toBeLessThan(4);
    }
  });
});
