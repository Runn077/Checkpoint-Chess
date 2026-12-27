import {
  type Evaluation,
  evaluationFromScore,
  otherMoves,
  type Result,
} from "@checkpoint-chess/chess-core";
import { createLinesReader } from "./read-lines";
import { createSearchQueue } from "./search-queue";
import { compareMovesCommands } from "./uci";

/** Longer than the evaluation, because it is split between several moves. */
const COMPARE_MS = 500;

/** Its own engine, so it never delays the evaluation or the AI's moves. */
const search = createSearchQueue();

/** A move with what is likely to follow, such as "e2e4" and "e7e5". */
export type EngineLine = { evaluation: Evaluation; moves: string[] };

type OtherLinesOptions = {
  /** Already known, so it is left out of the search. */
  bestMove: string;
  /** How many moves to find. There can be fewer. */
  count: number;
  abortSignal: AbortSignal;
};

/** Asks Stockfish at full strength for the next best moves after the best one. */
export async function findOtherLines(
  fen: string,
  { bestMove, count, abortSignal }: OtherLinesOptions,
): Promise<Result<EngineLine[]>> {
  const moves = otherMoves(fen, bestMove);
  if (moves.length === 0) return { ok: true, value: [] };

  const lines = await search(
    {
      commands: compareMovesCommands({
        fen,
        thinkMs: COMPARE_MS,
        moves,
        count,
      }),
      parseAnswer: createLinesReader(),
    },
    abortSignal,
  );
  if (!lines.ok) return lines;
  return {
    ok: true,
    value: lines.value.map(({ score, moves }) => ({
      evaluation: evaluationFromScore(fen, score),
      moves,
    })),
  };
}
