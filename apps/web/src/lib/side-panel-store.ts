import { create } from "zustand";

export const TABS = { analysis: "analysis", chat: "chat" } as const;

type SidePanelStore = {
  /** The selected tab, one of TABS. */
  tab: string;
  setTab: (tab: string) => void;
};

/** Which tab the side panel shows, so other parts of the page can open one. */
export const useSidePanelStore = create<SidePanelStore>((set) => ({
  tab: TABS.chat,
  setTab: (tab) => set({ tab }),
}));
