import {
  type EngineScore,
  evaluationFromScore,
  type PositionAnalysis,
  type Result,
} from "@checkpoint-chess/chess-core";
import { askEngine, startEngine } from "./ask-engine";
import { parseBestMove, parseScore, searchCommands } from "./uci";

/** Short, so the score follows the game closely. */
const EVALUATE_MS = 300;

/** Its own engine, so it never delays or changes the AI's moves. */
let worker: Worker | null = null;
let lastSearch: Promise<unknown> = Promise.resolve();

/**
 * Asks Stockfish at full strength who is ahead and which move is best. Searches
 * wait for each other, and one that was aborted before its turn is skipped.
 */
export function evaluatePosition(
  fen: string,
  abortSignal: AbortSignal,
): Promise<Result<PositionAnalysis>> {
  // A search that has started may finish, because stopping it would mean
  // loading the engine again.
  const search = lastSearch.then(() =>
    abortSignal.aborted
      ? ({ ok: false, error: "Stopped." } as const)
      : searchPosition(fen),
  );
  lastSearch = search;
  return search;
}

async function searchPosition(fen: string): Promise<Result<PositionAnalysis>> {
  worker ??= startEngine();
  const answer = await askEngine(worker, {
    commands: searchCommands({ fen, rating: null, thinkMs: EVALUATE_MS }),
    parseAnswer: createAnswerReader(),
    onShutDown: () => {
      worker = null;
    },
  });
  if (!answer.ok) return answer;
  const { score, bestMove } = answer.value;
  return {
    ok: true,
    value: { evaluation: evaluationFromScore(fen, score), bestMove },
  };
}

type SearchAnswer = { score: EngineScore; bestMove: string };

/** Makes a reader that gives the last score and the move once the search ends. */
function createAnswerReader(): (line: string) => SearchAnswer | null {
  let lastScore: EngineScore | null = null;
  return (line) => {
    lastScore = parseScore(line) ?? lastScore;
    const bestMove = parseBestMove(line);
    return lastScore && bestMove ? { score: lastScore, bestMove } : null;
  };
}
