import { choosingSide } from "./line-words";

/** Whether the person plays the opening, or plays against it. */
export type PlayRole = "learn" | "against";

/** Holds the role in an address, as in /openings/italian-game?play=against. */
export const ROLE_PARAM = "play";

/** Reads a role from an address. Anything unknown gives "learn". */
export function parsePlayRole(text: string | null): PlayRole {
  return text === "against" ? "against" : "learn";
}

/** The side the person plays in an opening. */
export function sideToPlay(
  openingMoves: string[],
  role: PlayRole,
): "white" | "black" {
  const choosing = choosingSide(openingMoves);
  if (role === "learn") return choosing;
  return choosing === "white" ? "black" : "white";
}
