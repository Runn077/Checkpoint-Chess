import type { KnownMove } from "@checkpoint-chess/chess-core";

/** Enough to choose from without filling the panel. */
const MAX_NAMED_MOVES = 3;

const orList = new Intl.ListFormat("en", { type: "disjunction" });

/** Names the most usual known moves, such as "3. Bc4 or 3. Bb5". */
export function nameMoves(moves: KnownMove[]): string {
  return orList.format(
    moves.slice(0, MAX_NAMED_MOVES).map(({ label }) => label),
  );
}

/** What the person asks the AI after leaving the opening. */
export function whyQuestion(
  opening: string,
  knownMoves: KnownMove[],
  playedLabel: string,
): string {
  return `Why does the ${opening} play ${nameMoves(knownMoves)} here instead of ${playedLabel}?`;
}
