import { create } from "zustand";
import type { Rating, RatingLimits } from "./uci";

type StrengthStore = {
  /** How strong Stockfish plays, from its next move on. */
  rating: Rating;
  setRating: (rating: Rating) => void;
  /** The ratings to choose from. Null until Stockfish has told us. */
  limits: RatingLimits | null;
  hasLimitsFailed: boolean;
};

/** How strong Stockfish plays. */
export const useStrengthStore = create<StrengthStore>((set) => ({
  rating: null,
  setRating: (rating) => set({ rating }),
  limits: null,
  hasLimitsFailed: false,
}));
