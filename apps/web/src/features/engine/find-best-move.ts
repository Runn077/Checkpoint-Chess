import type { Result } from "@chess-chat/chess-core";
import { askEngine, startEngine } from "./ask-engine";
import type { Level } from "./levels";
import { createLevelMoveReader } from "./read-level-move";
import {
  parseBestMove,
  type Rating,
  scoreMovesCommands,
  searchCommands,
} from "./uci";

/** Long enough for a strong move, short enough to feel like a reply. */
const THINK_MS = 1_000;

/** Kept between searches, so only the first one has to load the engine. */
let worker: Worker | null = null;

type SearchOptions = {
  rating: Rating;
  /** A level to play at instead of the rating, or null. */
  level: Level | null;
  abortSignal: AbortSignal;
};

/** Asks Stockfish for its move, such as "e2e4". Run one search at a time. */
export function findBestMove(
  fen: string,
  { rating, level, abortSignal }: SearchOptions,
): Promise<Result<string>> {
  const search = { fen, thinkMs: THINK_MS };
  worker ??= startEngine();
  return askEngine(worker, {
    ...(level === null
      ? {
          commands: searchCommands({ ...search, rating }),
          parseAnswer: parseBestMove,
        }
      : {
          commands: scoreMovesCommands(search),
          parseAnswer: createLevelMoveReader(level),
        }),
    abortSignal,
    onShutDown: () => {
      worker = null;
    },
  });
}
