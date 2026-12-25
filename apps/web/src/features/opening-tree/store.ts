import { create } from "zustand";

/** How little and how much of the space the tree can take from the moves. */
export const MIN_TREE_SHARE = 0.2;
export const MAX_TREE_SHARE = 1 - MIN_TREE_SHARE;

/** In a store, so switching tabs keeps how the tree is shown. */
type OpeningTreeStore = {
  /** Whether the tree is unfolded. */
  isOpen: boolean;
  /** The tree's part of the space it shares with the list of moves. */
  share: number;
  toggle: () => void;
  /** Changes the share, as far as the limits allow. */
  resize: (share: number) => void;
};

export const useOpeningTreeStore = create<OpeningTreeStore>((set) => ({
  isOpen: true,
  share: 0.5,
  toggle: () => set(({ isOpen }) => ({ isOpen: !isOpen })),
  resize: (share) =>
    set({ share: Math.min(MAX_TREE_SHARE, Math.max(MIN_TREE_SHARE, share)) }),
}));
