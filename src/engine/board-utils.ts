import type { Board, BoardConfig, Position, Cell } from '../types/index.ts';

export function createEmptyBoard(config: BoardConfig): Board {
  return Array.from({ length: config.rows }, () => Array.from<Cell>({ length: config.cols }).fill(null));
}

export function isInBounds(pos: Position, config: BoardConfig): boolean {
  return pos.row >= 0 && pos.row < config.rows && pos.col >= 0 && pos.col < config.cols;
}

export function getCell(board: Board, pos: Position): Cell {
  return board[pos.row]![pos.col]!;
}

export function setCell(board: Board, pos: Position, cell: Cell): Board {
  const newBoard = board.map((row) => [...row]);
  newBoard[pos.row]![pos.col] = cell;
  return newBoard;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}
