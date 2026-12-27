import { create } from "zustand";

/** In a store, so switching tabs keeps whether the tree is shown. */
type OpeningTreeStore = {
  /** Whether the tree is unfolded. */
  isOpen: boolean;
  toggle: () => void;
};

export const useOpeningTreeStore = create<OpeningTreeStore>((set) => ({
  isOpen: true,
  toggle: () => set(({ isOpen }) => ({ isOpen: !isOpen })),
}));
