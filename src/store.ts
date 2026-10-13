import { create } from 'zustand'

interface GalaxyState {
  stars: any[];
  selectedStar: string | null;
  isModalOpen: boolean;
  isEntered: boolean; // NUEVO
  setStars: (stars: any[]) => void;
  setSelectedStar: (id: string | null) => void;
  openModal: () => void;
  closeModal: () => void;
  enterStar: () => void; // NUEVO
  exitStar: () => void;  // NUEVO
}

export const useGalaxyStore = create<GalaxyState>((set) => ({
  stars: [],
  selectedStar: null,
  isModalOpen: false,
  isEntered: false, // NUEVO
  setStars: (stars) => set({ stars }),
  setSelectedStar: (selectedStar) => set({ selectedStar }),
  openModal: () => set({ isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false, selectedStar: null }),
  enterStar: () => set({ isEntered: true, isModalOpen: false }), // NUEVO
  exitStar: () => set({ isEntered: false, selectedStar: null }), // NUEVO
}));