import { create } from "zustand";

/** In a store, so switching tabs keeps whether the counts are shown. */
type RatingSummaryStore = {
  /** Whether the counts are unfolded. */
  isOpen: boolean;
  toggle: () => void;
};

export const useRatingSummaryStore = create<RatingSummaryStore>((set) => ({
  isOpen: true,
  toggle: () => set(({ isOpen }) => ({ isOpen: !isOpen })),
}));
