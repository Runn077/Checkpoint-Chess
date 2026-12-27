// Stockfish talks in lines of text called UCI, the standard for chess engines.

import type { EngineScore } from "@checkpoint-chess/chess-core";

const BEST_MOVE_LINE = /^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/;
const SCORED_MOVE_LINE =
  /^info depth (\d+) .*\bscore (cp|mate) (-?\d+) .*\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/;
/** Leaves out rough scores, which are only a lower or upper bound. */
const EXACT_SCORE_LINE =
  /^info depth .*\bscore (cp|mate) (-?\d+)(?! (?:lower|upper)bound)\b/;
/** A line's place among the ones being compared, and its moves. */
const RANK = / multipv (\d+) /;
const LINE_MOVES = / pv (.+)$/;
const RATING_LIMITS_LINE = /^option name UCI_Elo .*\bmin (\d+) max (\d+)/;

/** No chess position has more legal moves than this. */
const MOST_LEGAL_MOVES = 218;

/** What a checkmate is worth, in hundredths of a pawn. Above any other score. */
const MATE_SCORE = 100_000;
/** Makes a quick checkmate better than a slow one. */
const MATE_DELAY_COST = 100;

/** The lowest and highest rating that Stockfish can play at. */
export type RatingLimits = { min: number; max: number };

/** A rating to play at, or null for full strength. */
export type Rating = number | null;

/** Asks which options the engine has. One of them is the rating. */
export const LIST_OPTIONS_COMMAND = "uci";

/** Forgets earlier searches, which would otherwise change what this one finds. */
const FORGET_COMMAND = "setoption name Clear Hash";

type Search = { fen: string; thinkMs: number };

/** The commands that ask for the best move in a position. */
export function searchCommands({
  rating,
  ...search
}: Search & { rating: Rating }): string[] {
  return [
    ...ratingCommands(rating),
    scoredMovesCommand(1),
    ...startCommands(search),
  ];
}

type Analysis = {
  fen: string;
  /** How many positions to look at, which Stockfish calls nodes. */
  nodes: number;
};

/**
 * The commands that ask for the best move at full strength, with the same answer
 * every time. A time limit would depend on how fast and how busy the device is.
 */
export function analyzeCommands({ fen, nodes }: Analysis): string[] {
  return [
    ...ratingCommands(null),
    scoredMovesCommand(1),
    FORGET_COMMAND,
    positionCommand(fen),
    `go nodes ${nodes}`,
  ];
}

/** The commands that ask for a score for every legal move in a position. */
export function scoreMovesCommands(search: Search): string[] {
  return [
    ...ratingCommands(null),
    scoredMovesCommand(MOST_LEGAL_MOVES),
    // Earlier searches would tell it more than its depth shows.
    FORGET_COMMAND,
    ...startCommands(search),
  ];
}

type Comparison = Search & {
  /** The moves to choose from, such as "e2e4". */
  moves: string[];
  /** How many of them to report, best one first. */
  count: number;
};

/** The commands that ask which of these moves are the best. */
export function compareMovesCommands({
  fen,
  thinkMs,
  moves,
  count,
}: Comparison): string[] {
  const [position, go] = startCommands({ fen, thinkMs });
  return [
    ...ratingCommands(null),
    scoredMovesCommand(count),
    position,
    `${go} searchmoves ${moves.join(" ")}`,
  ];
}

function startCommands({ fen, thinkMs }: Search): [string, string] {
  return [positionCommand(fen), `go movetime ${thinkMs}`];
}

function positionCommand(fen: string): string {
  return `position fen ${fen}`;
}

function scoredMovesCommand(count: number): string {
  return `setoption name MultiPV value ${count}`;
}

/** The engine remembers its options, so full strength has to be set as well. */
function ratingCommands(rating: Rating): string[] {
  if (rating === null) return ["setoption name UCI_LimitStrength value false"];
  return [
    "setoption name UCI_LimitStrength value true",
    `setoption name UCI_Elo value ${rating}`,
  ];
}

/** Reads the chosen move, such as "e2e4" or "e7e8q". Null for any other line. */
export function parseBestMove(line: string): string | null {
  return BEST_MOVE_LINE.exec(line)?.[1] ?? null;
}

type ScoredMove = {
  move: string;
  /** For the side to move, in hundredths of a pawn. */
  score: number;
  /** How many moves ahead the engine had looked. */
  depth: number;
};

/** Reads a move's score while the engine searches. Null for any other line. */
export function parseScoredMove(line: string): ScoredMove | null {
  const [, depth, unit, amount, move] = SCORED_MOVE_LINE.exec(line) ?? [];
  if (move === undefined) return null;
  const score = Number(amount);
  return {
    move,
    score: unit === "mate" ? mateScore(score) : score,
    depth: Number(depth),
  };
}

/** Reads the score of the position being searched. Null for any other line. */
export function parseScore(line: string): EngineScore | null {
  const [, unit, amount] = EXACT_SCORE_LINE.exec(line) ?? [];
  if (amount === undefined) return null;
  return {
    unit: unit === "mate" ? "mate" : "centipawns",
    amount: Number(amount),
  };
}

/** A move with the ones that Stockfish expects after it. */
export type ScoredLine = {
  /** Its place among the moves being compared. 1 is the best. */
  rank: number;
  score: EngineScore;
  moves: string[];
};

/** Reads an exact score with its moves. Null for any other line. */
export function parseScoredLine(line: string): ScoredLine | null {
  const score = parseScore(line);
  const moves = LINE_MOVES.exec(line)?.[1]?.trim().split(" ");
  if (!score || !moves) return null;
  // The rank may be left out when only one move is asked for.
  return { rank: Number(RANK.exec(line)?.[1] ?? 1), score, moves };
}

/** Negative moves to mate mean that the side to move gets checkmated. */
function mateScore(movesToMate: number): number {
  const delayCost = Math.abs(movesToMate) * MATE_DELAY_COST;
  return Math.sign(movesToMate) * (MATE_SCORE - delayCost);
}

/** Reads the ratings the engine supports. Null for any other line. */
export function parseRatingLimits(line: string): RatingLimits | null {
  const match = RATING_LIMITS_LINE.exec(line);
  return match && { min: Number(match[1]), max: Number(match[2]) };
}
