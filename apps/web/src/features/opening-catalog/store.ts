import type {
  OpeningGroup,
  RankedGroup,
  Result,
} from "@checkpoint-chess/chess-core";
import { create } from "zustand";
import { FIRST_ORDERS, type SortOrder } from "./sort-openings";

/** How many openings show at first, and how many "Show more" adds. */
const OPENINGS_STEP = 24;

/** Openings or variations with the most played first. */
export type Ranking = {
  found: RankedGroup[];
  /** False while more are being looked up, or after a lookup failed. */
  isComplete: boolean;
};

/** In a store, so the back button finds the page as it was. */
type OpeningCatalogStore = {
  /** Every opening, or why they didn't load. Null until that is clear. */
  openings: Result<OpeningGroup[]> | null;
  /** By what was ranked, such as the name of the opening. */
  rankings: ReadonlyMap<string, Ranking>;
  /** What is in the search field. */
  query: string;
  /** How the openings are sorted. */
  order: SortOrder;
  /** How many openings show. A new search or sorting starts over. */
  shownCount: number;
  showMore: () => void;
  setQuery: (query: string) => void;
  setOrder: (order: SortOrder) => void;
  setRanking: (id: string, ranking: Ranking) => void;
};

export const useOpeningCatalogStore = create<OpeningCatalogStore>((set) => ({
  openings: null,
  rankings: new Map(),
  query: "",
  order: FIRST_ORDERS.top,
  shownCount: OPENINGS_STEP,
  showMore: () =>
    set(({ shownCount }) => ({ shownCount: shownCount + OPENINGS_STEP })),
  setQuery: (query) => set({ query, shownCount: OPENINGS_STEP }),
  setOrder: (order) => set({ order, shownCount: OPENINGS_STEP }),
  setRanking: (id, ranking) =>
    set(({ rankings }) => ({
      rankings: new Map(rankings).set(id, ranking),
    })),
}));
