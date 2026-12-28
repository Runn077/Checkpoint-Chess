import {
  finalEvaluation,
  type OpeningGroup,
  type PlayedMove,
  playMoves,
  rankByGames,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { lookUpGames } from "@/features/move-stats";
import { chooseMainMove, type LineProblem } from "./choose-main-move";
import { isTurnOf, type Side } from "./sides";

/** A line reaches at least move 8 of both sides, where most openings end. */
const MIN_LINE_LENGTH = 16;

/** A long variation goes on for 3 more moves of both sides. */
const MIN_MOVES_AFTER_VARIATION = 6;

export type MainLine = {
  /** From the start of the game. It grows at the end during the search. */
  moves: PlayedMove[];
  status: "searching" | "complete" | LineProblem;
};

type SearchOptions = {
  /** What an earlier search found. Empty to start from the beginning. */
  knownMoves: PlayedMove[];
  /** The side that learns the line. It gets the last move. */
  side: Side;
  signal: AbortSignal;
  /** Gets the line again each time it changes. */
  onProgress: (line: MainLine) => void;
};

/** Finds the moves into a variation and the best known ones after it. */
export async function findMainLine(
  variation: OpeningGroup,
  { knownMoves, side, signal, onProgress }: SearchOptions,
) {
  let moves =
    knownMoves.length > 0
      ? knownMoves
      : playMoves(STARTING_FEN, await findWayInto(variation, signal));
  let status: MainLine["status"] = "searching";

  while (status === "searching" && !signal.aborted) {
    onProgress({ moves, status });
    const fen = moves.at(-1)?.fenAfter ?? STARTING_FEN;
    if (isLongEnough(moves, variation, side) || finalEvaluation(fen)) {
      status = "complete";
      break;
    }
    const next = await chooseMainMove(fen, signal);
    if (next.ok) moves = [...moves, next.value];
    else status = next.problem;
  }
  if (!signal.aborted) onProgress({ moves, status });
}

/** The most played way into the variation, or the shortest if that is unknown. */
async function findWayInto(
  variation: OpeningGroup,
  signal: AbortSignal,
): Promise<string[]> {
  const ways = rankByGames([variation], (moves) => lookUpGames(moves, signal));
  for await (const { moves } of ways) return moves;
  return variation.moves;
}

function isLongEnough(
  { length }: PlayedMove[],
  variation: OpeningGroup,
  side: Side,
): boolean {
  const enough = Math.max(
    MIN_LINE_LENGTH,
    variation.moves.length + MIN_MOVES_AFTER_VARIATION,
  );
  const hasLastMove = !isTurnOf(side, length);
  return length >= enough && hasLastMove;
}
