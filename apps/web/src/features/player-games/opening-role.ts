import type { OpeningChoice, Side } from "./openings";

/** Whether the player chose the opening or the opponent did. */
export type OpeningRole = "plays" | "faces";

/** Openings that need the same moves from both sides. */
const SHARED_OPENINGS = new Set(["Four Knights Game"]);

/** White's ways to play against a defense, which are named after it. */
const WHITE_CHOICES = new Set([
  "Alapin Sicilian Defense",
  "Closed Sicilian Defense",
]);

/** Black's openings that aren't called a defense. */
const BLACK_CHOICES = new Set([
  "Benko Gambit",
  "Budapest Gambit",
  "Elephant Gambit",
  "Englund Gambit",
  "Indian Game",
  "Latvian Gambit",
  "Magnus Queens Gambit",
]);

/** Black defends, and answers White's gambit with one of Black's own. */
const BLACK_KIND = /(?:Defense|Countergambit)$/;

/** What the other side does with the opening named before it. */
const REPLY = / (?:Accepted|Declined)$/;

/** Whether an opening is the player's own choice, seen from their side. */
export function openingRole({ side, name }: OpeningChoice): OpeningRole {
  if (SHARED_OPENINGS.has(name)) return "plays";
  return choosingSide(name) === side ? "plays" : "faces";
}

/** The side whose move makes it this opening, going by chess.com's name. */
function choosingSide(name: string): Side {
  if (REPLY.test(name)) {
    return choosingSide(name.replace(REPLY, "")) === "white"
      ? "black"
      : "white";
  }
  if (WHITE_CHOICES.has(name)) return "white";
  return BLACK_CHOICES.has(name) || BLACK_KIND.test(name) ? "black" : "white";
}
