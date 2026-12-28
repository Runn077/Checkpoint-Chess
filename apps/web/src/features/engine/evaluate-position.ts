import {
  evaluationFromScore,
  type PositionAnalysis,
  type Result,
} from "@checkpoint-chess/chess-core";
import { createSearchQueue } from "./search-queue";
import {
  analyzeCommands,
  parseBestMove,
  parseScoredLine,
  type ScoredLine,
} from "./uci";

/**
 * How many positions Stockfish looks at for each answer. A fixed amount instead
 * of a fixed time, so the same game always gets the same ratings.
 */
const EVALUATE_NODES = 150_000;

/** For a second look at a close call. It takes about a second. */
const LONGER_NODES = 4 * EVALUATE_NODES;

/** Its own engine, so it never delays or changes the AI's moves. */
const search = createSearchQueue();

/** An analysis with the moves that Stockfish expects, the best one first. */
export type AnalysisWithLine = PositionAnalysis & { line: string[] };

/** Asks Stockfish at full strength who is ahead and which move is best. */
export function evaluatePosition(fen: string, abortSignal: AbortSignal) {
  return evaluate({ fen, nodes: EVALUATE_NODES }, abortSignal);
}

/** The same with a longer search, which is more reliable but slower. */
export function evaluateLonger(fen: string, abortSignal: AbortSignal) {
  return evaluate({ fen, nodes: LONGER_NODES }, abortSignal);
}

async function evaluate(
  { fen, nodes }: { fen: string; nodes: number },
  abortSignal: AbortSignal,
): Promise<Result<AnalysisWithLine>> {
  const answer = await search(
    {
      commands: analyzeCommands({ fen, nodes }),
      parseAnswer: createAnswerReader(),
    },
    abortSignal,
  );
  if (!answer.ok) return answer;
  const { score, moves, bestMove } = answer.value;
  return {
    ok: true,
    value: {
      evaluation: evaluationFromScore(fen, score),
      bestMove,
      // The last line can be about another move if the search ended just then.
      line: moves[0] === bestMove ? moves : [bestMove],
    },
  };
}

type SearchAnswer = ScoredLine & { bestMove: string };

/** Makes a reader that gives the last score and the move once the search ends. */
function createAnswerReader(): (line: string) => SearchAnswer | null {
  let last: ScoredLine | null = null;
  return (line) => {
    last = parseScoredLine(line) ?? last;
    const bestMove = parseBestMove(line);
    return last && bestMove ? { ...last, bestMove } : null;
  };
}
