import { create } from 'zustand';

export type AppScreen = 'setup' | 'game';
export type SetupTab = 'board' | 'pieces' | 'layout' | 'rules' | 'play';

interface UIStore {
  screen: AppScreen;
  setupTab: SetupTab;
  editingPieceId: string | null;

  setScreen: (screen: AppScreen) => void;
  setSetupTab: (tab: SetupTab) => void;
  setEditingPieceId: (id: string | null) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  screen: 'setup',
  setupTab: 'board',
  editingPieceId: null,

  setScreen: (screen) => set({ screen }),
  setSetupTab: (tab) => set({ setupTab: tab }),
  setEditingPieceId: (id) => set({ editingPieceId: id }),
}));
