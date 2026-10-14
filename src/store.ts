import { create } from 'zustand'

interface PlacedItem {
  id: string;
  emoji: string;
  position: [number, number, number];
}

interface GalaxyState {
  stars: any[];
  selectedStar: string | null;
  isModalOpen: boolean;
  isEntered: boolean;
  
  // NUEVO: Estados del Modo Edición
  isEditing: boolean;
  activeBrush: string;
  placedItems: PlacedItem[];
  
  setStars: (stars: any[]) => void;
  setSelectedStar: (id: string | null) => void;
  openModal: () => void;
  closeModal: () => void;
  enterStar: () => void;
  exitStar: () => void;
  
  // NUEVO: Funciones de Edición
  setIsEditing: (val: boolean) => void;
  setActiveBrush: (emoji: string) => void;
  setPlacedItems: (items: PlacedItem[]) => void;
  addPlacedItem: (item: PlacedItem) => void;
  removePlacedItem: (id: string) => void;
}

export const useGalaxyStore = create<GalaxyState>((set) => ({
  stars: [],
  selectedStar: null,
  isModalOpen: false,
  isEntered: false,
  
  isEditing: false,
  activeBrush: '👾', // Mascota por defecto
  placedItems: [],

  setStars: (stars) => set({ stars }),
  setSelectedStar: (selectedStar) => set({ selectedStar }),
  openModal: () => set({ isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false, selectedStar: null }),
  enterStar: () => set({ isEntered: true, isModalOpen: false }),
  exitStar: () => set({ isEntered: false, selectedStar: null, isEditing: false, placedItems: [] }),

  setIsEditing: (val) => set({ isEditing: val }),
  setActiveBrush: (emoji) => set({ activeBrush: emoji }),
  setPlacedItems: (items) => set({ placedItems: items }),
  addPlacedItem: (item) => set((state) => ({ placedItems: [...state.placedItems, item] })),
  removePlacedItem: (id) => set((state) => ({ placedItems: state.placedItems.filter(i => i.id !== id) }))
}));