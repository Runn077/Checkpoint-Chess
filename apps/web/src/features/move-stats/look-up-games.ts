import { playMoves, STARTING_FEN } from "@checkpoint-chess/chess-core";
import { findMoveStats } from "./find-move-stats";
import { ALL_RATINGS } from "./store";

/**
 * How often moves were played after some moves, by players of all ratings. Null
 * if Lichess doesn't answer.
 */
export function lookUpGames(moves: string[], signal: AbortSignal) {
  const position = playMoves(STARTING_FEN, moves).at(-1);
  return findMoveStats(position?.fenAfter ?? STARTING_FEN, signal, ALL_RATINGS);
}
