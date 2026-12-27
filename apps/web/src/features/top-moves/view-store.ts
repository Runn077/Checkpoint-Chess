import { create } from "zustand";

/** In a store, so switching tabs keeps whether the list is shown. */
type TopMovesViewStore = {
  /** Whether the list is unfolded. */
  isOpen: boolean;
  toggle: () => void;
};

export const useTopMovesViewStore = create<TopMovesViewStore>((set) => ({
  isOpen: true,
  toggle: () => set(({ isOpen }) => ({ isOpen: !isOpen })),
}));
