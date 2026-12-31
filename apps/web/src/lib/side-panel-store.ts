import { create } from "zustand";

export const TABS = {
  summary: "summary",
  moves: "moves",
  popularMoves: "popular-moves",
  chat: "chat",
} as const;

type SidePanelStore = {
  /** The selected tab, one of TABS. */
  tab: string;
  setTab: (tab: string) => void;
};

/** Which tab the side panel shows, so other parts of the page can open one. */
export const useSidePanelStore = create<SidePanelStore>((set) => ({
  // The summary has nothing to show until there are moves.
  tab: TABS.moves,
  setTab: (tab) => set({ tab }),
}));
