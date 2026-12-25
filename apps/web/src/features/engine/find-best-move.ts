import type { Result } from "@chess-chat/chess-core";
import { askEngine, startEngine } from "./ask-engine";
import { parseBestMove, type Rating, searchCommands } from "./uci";

/** Long enough for a strong move, short enough to feel like a reply. */
const THINK_MS = 1_000;

/** Kept between searches, so only the first one has to load the engine. */
let worker: Worker | null = null;

type SearchOptions = { rating: Rating; abortSignal: AbortSignal };

/** Asks Stockfish for its move, such as "e2e4". Run one search at a time. */
export function findBestMove(
  fen: string,
  { rating, abortSignal }: SearchOptions,
): Promise<Result<string>> {
  worker ??= startEngine();
  return askEngine(worker, {
    commands: searchCommands({ fen, rating, thinkMs: THINK_MS }),
    parseAnswer: parseBestMove,
    abortSignal,
    onShutDown: () => {
      worker = null;
    },
  });
}
