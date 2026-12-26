import type { Side } from "./openings";

/** Which of the player's games a part of the page is about. */
export type SideFilter = Side | "both";

export const SIDE_FILTERS: SideFilter[] = ["both", "white", "black"];

/** Reads a side from text such as "white". Anything else gives both. */
export function parseSideFilter(text: string | null): SideFilter {
  return SIDE_FILTERS.find((filter) => filter === text) ?? "both";
}
