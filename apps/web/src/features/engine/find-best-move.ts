import type { Result } from "@checkpoint-chess/chess-core";
import { askEngine, type Question, startEngine } from "./ask-engine";
import type { Level } from "./levels";
import type { Candidate } from "./move-picker";
import { createLevelMoveReader } from "./read-level-move";
import { createMoveScoresReader } from "./read-move-scores";
import { styleMove } from "./style-move";
import { STYLE_PREFERENCES, type Style } from "./styles";
import {
  parseBestMove,
  type Rating,
  scoreMovesCommands,
  searchCommands,
} from "./uci";

/** Long enough for a strong move, short enough to feel like a reply. */
const THINK_MS = 1_000;

/** Extra time to compare the moves for a style. Short, so it isn't noticed. */
const STYLE_MS = 300;

/** Kept between searches, so only the first one has to load the engine. */
let worker: Worker | null = null;

type SearchOptions = {
  rating: Rating;
  /** A level to play at instead of the rating, or null. */
  level: Level | null;
  abortSignal: AbortSignal;
};

type StyledSearchOptions = SearchOptions & { style: Style };

/**
 * Asks Stockfish for its move, such as "e2e4". The strength decides how good the
 * move is, and then the style may swap it for one about as good. Run one search
 * at a time.
 */
export async function findBestMove(
  fen: string,
  { style, ...options }: StyledSearchOptions,
): Promise<Result<string>> {
  const picked = await searchMove(fen, options);
  const preferences = STYLE_PREFERENCES[style];
  if (!picked.ok || preferences === null) return picked;

  const scores = await scoreMoves(fen, options.abortSignal);
  if (!scores.ok) return scores;
  return {
    ok: true,
    value: styleMove(fen, {
      picked: picked.value,
      candidates: scores.value,
      preferences,
    }),
  };
}

function scoreMoves(
  fen: string,
  abortSignal: AbortSignal,
): Promise<Result<Candidate[]>> {
  return ask({
    commands: scoreMovesCommands({ fen, thinkMs: STYLE_MS }),
    parseAnswer: createMoveScoresReader(),
    abortSignal,
  });
}

function searchMove(
  fen: string,
  { rating, level, abortSignal }: SearchOptions,
): Promise<Result<string>> {
  const search = { fen, thinkMs: THINK_MS };
  return ask({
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
  });
}

function ask<Answer>(
  question: Omit<Question<Answer>, "onShutDown">,
): Promise<Result<Answer>> {
  worker ??= startEngine();
  return askEngine(worker, {
    ...question,
    onShutDown: () => {
      worker = null;
    },
  });
}
