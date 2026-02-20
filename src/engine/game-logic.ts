import type { Board, BoardConfig, Position } from '../types/index.ts';
import type { GameState, MoveRecord, GameConfig } from '../types/index.ts';
import type { PieceType, PlayerColor } from '../types/index.ts';
import { getCell, setCell } from './board-utils.ts';
import { getLegalMoves } from './movement-resolver.ts';

export function createInitialGameState(config: GameConfig): GameState {
  return {
    board: config.initialBoard.map((row) => [...row]),
    currentTurn: 'white',
    moveHistory: [],
    winner: null,
    isGameOver: false,
  };
}

export function executeMove(state: GameState, from: Position, to: Position, config: GameConfig): GameState {
  if (state.isGameOver) return state;

  const piece = getCell(state.board, from);
  if (!piece) return state;
  if (piece.color !== state.currentTurn) return state;

  // Verify the move is legal
  const legalMoves = getLegalMoves(state.board, config.boardConfig, from, config.pieceTypes);
  const isLegal = legalMoves.some((m) => m.row === to.row && m.col === to.col);
  if (!isLegal) return state;

  const captured = getCell(state.board, to);

  // Execute move
  let newBoard = setCell(state.board, from, null);
  newBoard = setCell(newBoard, to, { ...piece, hasMoved: true });

  const moveRecord: MoveRecord = {
    from,
    to,
    pieceTypeId: piece.typeId,
    color: piece.color,
    captured: captured?.typeId ?? null,
  };

  // Check win condition: was a target piece captured?
  const winner = checkWinCondition(captured, config.pieceTypes, state.currentTurn);

  const nextTurn: PlayerColor = state.currentTurn === 'white' ? 'black' : 'white';

  return {
    board: newBoard,
    currentTurn: winner ? state.currentTurn : nextTurn,
    moveHistory: [...state.moveHistory, moveRecord],
    winner,
    isGameOver: winner !== null,
  };
}

function checkWinCondition(
  capturedPiece: ReturnType<typeof getCell>,
  pieceTypes: PieceType[],
  capturer: PlayerColor,
): PlayerColor | null {
  if (!capturedPiece) return null;

  const capturedType = pieceTypes.find((pt) => pt.id === capturedPiece.typeId);
  if (capturedType?.isTargetPiece) {
    return capturer;
  }

  return null;
}

export function undoLastMove(state: GameState, config: GameConfig): GameState {
  if (state.moveHistory.length === 0) return state;

  // Replay all moves except the last one from initial state
  let replayState = createInitialGameState(config);
  const movesToReplay = state.moveHistory.slice(0, -1);

  for (const move of movesToReplay) {
    replayState = executeMove(replayState, move.from, move.to, config);
  }

  return replayState;
}

export function getAllLegalMovesForPlayer(
  board: Board,
  config: BoardConfig,
  pieceTypes: PieceType[],
  color: PlayerColor,
): { from: Position; moves: ReturnType<typeof getLegalMoves> }[] {
  const result: { from: Position; moves: ReturnType<typeof getLegalMoves> }[] = [];

  for (let row = 0; row < config.rows; row++) {
    for (let col = 0; col < config.cols; col++) {
      const piece = getCell(board, { row, col });
      if (piece && piece.color === color) {
        const moves = getLegalMoves(board, config, { row, col }, pieceTypes);
        if (moves.length > 0) {
          result.push({ from: { row, col }, moves });
        }
      }
    }
  }

  return result;
}
