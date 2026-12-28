import { openingSlug } from "@checkpoint-chess/chess-core";

/** The address of the page with all openings. */
export const OPENINGS_PATH = "/openings";

/** The address of one opening, such as /openings/italian-game. */
export function openingPath(name: string): string {
  return `${OPENINGS_PATH}/${openingSlug(name)}`;
}

/** The address of one variation, such as /openings/italian-game/evans-gambit. */
export function variationPath(openingName: string, name: string): string {
  return `${openingPath(openingName)}/${openingSlug(name)}`;
}
