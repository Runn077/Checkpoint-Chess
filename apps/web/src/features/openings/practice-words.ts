import {
  isWhiteMove,
  type KnownMove,
  type PlayedMove,
} from "@checkpoint-chess/chess-core";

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

/** Says what the AI's side played, and the person's move it answers, if any. */
export function movesNote(
  reply: PlayedMove,
  answered: PlayedMove | null,
): string {
  const side = isWhiteMove(reply) ? "White" : "Black";
  return answered
    ? `You played ${answered.label}, and ${side} answered ${reply.label}`
    : `${side} played ${reply.label}`;
}

export function reachedNote(opening: string): string {
  return `This is the ${opening}.`;
}

export function leftNote(
  opening: string,
  { playedLabel, knownMoves }: { playedLabel: string; knownMoves: KnownMove[] },
): string {
  return `${playedLabel} leaves the ${opening}, which plays ${nameMoves(knownMoves)} here. You can try again or play on.`;
}

export function finishedNote({ label }: PlayedMove): string {
  return `${label} was the last known move. Stockfish answers from here.`;
}
