import type { MovementRule } from './movement.ts';

export type PlayerColor = 'white' | 'black';

export interface PieceType {
  id: string;
  name: string;
  symbol: string; // Unicode character
  movementRules: MovementRule[];
  isTargetPiece: boolean; // if captured, owner loses
}

export interface PieceInstance {
  id: string;
  typeId: string;
  color: PlayerColor;
  hasMoved: boolean;
}
