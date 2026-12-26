import type { Result } from "@checkpoint-chess/chess-core";
import { askEngine, startEngine } from "./ask-engine";
import {
  LIST_OPTIONS_COMMAND,
  parseRatingLimits,
  type RatingLimits,
} from "./uci";

/** Asks Stockfish which ratings it supports, so an update can change them. */
export async function readRatingLimits(
  abortSignal: AbortSignal,
): Promise<Result<RatingLimits>> {
  // Its own engine, because the other one may be busy choosing a move.
  const engine = startEngine();
  const limits = await askEngine(engine, {
    commands: [LIST_OPTIONS_COMMAND],
    parseAnswer: parseRatingLimits,
    abortSignal,
  });
  engine.terminate();
  return limits;
}
