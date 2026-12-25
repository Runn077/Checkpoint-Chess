import {
  type EngineScore,
  type Evaluation,
  evaluationFromScore,
  type Result,
} from "@chess-chat/chess-core";
import { askEngine, startEngine } from "./ask-engine";
import { parseBestMove, parseScore, searchCommands } from "./uci";

/** Short, so the score follows the game closely. */
const EVALUATE_MS = 300;

/** Its own engine, so it never delays or changes the AI's moves. */
let worker: Worker | null = null;
let lastSearch: Promise<unknown> = Promise.resolve();

/**
 * Asks Stockfish at full strength who is ahead. Searches wait for each other,
 * and one that was aborted before its turn is skipped.
 */
export function evaluatePosition(
  fen: string,
  abortSignal: AbortSignal,
): Promise<Result<Evaluation>> {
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

async function searchPosition(fen: string): Promise<Result<Evaluation>> {
  worker ??= startEngine();
  const score = await askEngine(worker, {
    commands: searchCommands({ fen, rating: null, thinkMs: EVALUATE_MS }),
    parseAnswer: createScoreReader(),
    onShutDown: () => {
      worker = null;
    },
  });
  return score.ok
    ? { ok: true, value: evaluationFromScore(fen, score.value) }
    : score;
}

/** Makes a reader that gives the last score once the search ends. */
function createScoreReader(): (line: string) => EngineScore | null {
  let lastScore: EngineScore | null = null;
  return (line) => {
    lastScore = parseScore(line) ?? lastScore;
    return parseBestMove(line) === null ? null : lastScore;
  };
}
