import type { PieceInstance } from './piece.ts';

export interface BoardConfig {
  rows: number;
  cols: number;
}

export interface Position {
  row: number;
  col: number;
}

// Cell is null (empty) or holds a PieceInstance
export type Cell = PieceInstance | null;

// Board is a 2D array indexed [row][col], row 0 = white's back rank
export type Board = Cell[][];
