import { create } from 'zustand';
import type { GameConfig } from '../types/index.ts';
import type { PieceType } from '../types/index.ts';
import type { Board } from '../types/index.ts';
import { getStandardChessConfig, getMiniChessConfig, getBlankConfig } from '../engine/presets.ts';
import { createEmptyBoard } from '../engine/board-utils.ts';

interface ConfigStore {
  config: GameConfig;

  // Actions
  loadPreset: (preset: 'standard' | 'mini' | 'blank') => void;
  setBoardSize: (rows: number, cols: number) => void;
  setPieceTypes: (pieceTypes: PieceType[]) => void;
  updatePieceType: (id: string, updates: Partial<PieceType>) => void;
  addPieceType: (pieceType: PieceType) => void;
  removePieceType: (id: string) => void;
  setInitialBoard: (board: Board) => void;
}

export const useConfigStore = create<ConfigStore>((set) => ({
  config: getStandardChessConfig(),

  loadPreset: (preset) => {
    switch (preset) {
      case 'standard':
        set({ config: getStandardChessConfig() });
        break;
      case 'mini':
        set({ config: getMiniChessConfig() });
        break;
      case 'blank':
        set({ config: getBlankConfig() });
        break;
    }
  },

  setBoardSize: (rows, cols) =>
    set((state) => ({
      config: {
        ...state.config,
        boardConfig: { rows, cols },
        initialBoard: createEmptyBoard({ rows, cols }),
      },
    })),

  setPieceTypes: (pieceTypes) =>
    set((state) => ({
      config: { ...state.config, pieceTypes },
    })),

  updatePieceType: (id, updates) =>
    set((state) => ({
      config: {
        ...state.config,
        pieceTypes: state.config.pieceTypes.map((pt) => (pt.id === id ? { ...pt, ...updates } : pt)),
      },
    })),

  addPieceType: (pieceType) =>
    set((state) => ({
      config: {
        ...state.config,
        pieceTypes: [...state.config.pieceTypes, pieceType],
      },
    })),

  removePieceType: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        pieceTypes: state.config.pieceTypes.filter((pt) => pt.id !== id),
      },
    })),

  setInitialBoard: (board) =>
    set((state) => ({
      config: { ...state.config, initialBoard: board },
    })),
}));
