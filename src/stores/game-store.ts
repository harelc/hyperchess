import { create } from 'zustand';
import type { GameState, GameConfig } from '../types/index.ts';
import type { Position } from '../types/index.ts';
import type { ResolvedMove } from '../types/index.ts';
import { createInitialGameState, executeMove, undoLastMove } from '../engine/game-logic.ts';
import { getLegalMoves } from '../engine/movement-resolver.ts';

interface GameStore {
  gameState: GameState | null;
  config: GameConfig | null;
  selectedPosition: Position | null;
  legalMoves: ResolvedMove[];

  // Actions
  startGame: (config: GameConfig) => void;
  selectSquare: (pos: Position) => void;
  clearSelection: () => void;
  undo: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  config: null,
  selectedPosition: null,
  legalMoves: [],

  startGame: (config) => {
    set({
      config,
      gameState: createInitialGameState(config),
      selectedPosition: null,
      legalMoves: [],
    });
  },

  selectSquare: (pos) => {
    const { gameState, config, selectedPosition, legalMoves } = get();
    if (!gameState || !config || gameState.isGameOver) return;

    // If we already have a selection and clicked a legal move target, execute the move
    if (selectedPosition) {
      const targetMove = legalMoves.find((m) => m.row === pos.row && m.col === pos.col);
      if (targetMove) {
        const newState = executeMove(gameState, selectedPosition, pos, config);
        set({
          gameState: newState,
          selectedPosition: null,
          legalMoves: [],
        });
        return;
      }
    }

    // Otherwise, try selecting a piece
    const piece = gameState.board[pos.row]?.[pos.col];
    if (piece && piece.color === gameState.currentTurn) {
      const moves = getLegalMoves(gameState.board, config.boardConfig, pos, config.pieceTypes);
      set({
        selectedPosition: pos,
        legalMoves: moves,
      });
    } else {
      set({ selectedPosition: null, legalMoves: [] });
    }
  },

  clearSelection: () => {
    set({ selectedPosition: null, legalMoves: [] });
  },

  undo: () => {
    const { gameState, config } = get();
    if (!gameState || !config) return;
    set({
      gameState: undoLastMove(gameState, config),
      selectedPosition: null,
      legalMoves: [],
    });
  },

  resetGame: () => {
    const { config } = get();
    if (!config) return;
    set({
      gameState: createInitialGameState(config),
      selectedPosition: null,
      legalMoves: [],
    });
  },
}));
