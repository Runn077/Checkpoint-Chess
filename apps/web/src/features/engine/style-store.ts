import { create } from "zustand";
import type { Style } from "./styles";

type StyleStore = {
  style: Style;
  setStyle: (style: Style) => void;
};

/** How Stockfish likes to play, from its next move on. */
export const useStyleStore = create<StyleStore>((set) => ({
  style: "balanced",
  setStyle: (style) => set({ style }),
}));
