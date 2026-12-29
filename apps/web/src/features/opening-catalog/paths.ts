import { openingSlug } from "@checkpoint-chess/chess-core";
import { type PlayRole, ROLE_PARAM } from "./play-role";

/** The address of the page with all openings. */
export const OPENINGS_PATH = "/openings";

/** The address of one opening, such as /openings/italian-game. */
export function openingPath(name: string, role: PlayRole = "learn"): string {
  return withRole(`${OPENINGS_PATH}/${openingSlug(name)}`, role);
}

/** The address of one variation, such as /openings/italian-game/evans-gambit. */
export function variationPath(
  openingName: string,
  name: string,
  role: PlayRole,
): string {
  return withRole(`${openingPath(openingName)}/${openingSlug(name)}`, role);
}

function withRole(path: string, role: PlayRole): string {
  return role === "learn" ? path : `${path}?${ROLE_PARAM}=${role}`;
}
