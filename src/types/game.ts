import type { Board, BoardConfig, Position } from './board.ts';
import type { PieceType, PlayerColor } from './piece.ts';

export interface GameConfig {
  boardConfig: BoardConfig;
  pieceTypes: PieceType[];
  initialBoard: Board;
}

export interface MoveRecord {
  from: Position;
  to: Position;
  pieceTypeId: string;
  color: PlayerColor;
  captured: string | null; // typeId of captured piece
}

export interface GameState {
  board: Board;
  currentTurn: PlayerColor;
  moveHistory: MoveRecord[];
  winner: PlayerColor | null;
  isGameOver: boolean;
}
