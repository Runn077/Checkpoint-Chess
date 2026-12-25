import { create } from "zustand";
import type { Level } from "./levels";
import type { Rating, RatingLimits } from "./uci";

type StrengthStore = {
  /** An easier level to play at instead of the rating, or null. */
  level: Level | null;
  setLevel: (level: Level | null) => void;
  /** Kept while a level is chosen, so going back to it is easy. */
  rating: Rating;
  setRating: (rating: Rating) => void;
  /** The ratings to choose from. Null until Stockfish has told us. */
  limits: RatingLimits | null;
  hasLimitsFailed: boolean;
};

/** How strong Stockfish plays, from its next move on. */
export const useStrengthStore = create<StrengthStore>((set) => ({
  level: null,
  setLevel: (level) => set({ level }),
  rating: null,
  setRating: (rating) => set({ rating }),
  limits: null,
  hasLimitsFailed: false,
}));
