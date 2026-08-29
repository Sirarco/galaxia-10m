import { create } from 'zustand'

interface GalaxyState {
  selectedStar: number | null;
  setSelectedStar: (id: number | null) => void;
  stars: any[];
  setStars: (stars: any[]) => void;
}

export const useGalaxyStore = create<GalaxyState>((set) => ({
  selectedStar: null,
  setSelectedStar: (id) => set({ selectedStar: id }),
  stars: [],
  setStars: (stars) => set({ stars: stars }),
}))