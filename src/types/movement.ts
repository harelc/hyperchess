export interface MoveVector {
  dRow: number;
  dCol: number;
}

export type SymmetryMode = 'none' | 'mirror-col' | 'mirror-row' | 'mirror-both' | 'full';
export type MoveCapability = 'move' | 'capture' | 'both';
export type MoveDirection = 'any' | 'forward' | 'backward';

export interface MovementRule {
  vector: MoveVector;
  maxRepeat: number; // 1 = single step (king/knight), Infinity = sliding (rook/bishop/queen)
  capability: MoveCapability;
  isJump: boolean; // true = can jump over pieces (knight-like)
  symmetry: SymmetryMode;
  firstMoveOnly: boolean;
  direction: MoveDirection; // forward = toward opponent's side
}

export interface ResolvedMove {
  row: number;
  col: number;
  isCapture: boolean;
}
