import { openingSlug } from "@checkpoint-chess/chess-core";

/** The address of the page with all openings. */
export const OPENINGS_PATH = "/openings";

/** The address of one opening, such as /openings/italian-game. */
export function openingPath(name: string): string {
  return `${OPENINGS_PATH}/${openingSlug(name)}`;
}
