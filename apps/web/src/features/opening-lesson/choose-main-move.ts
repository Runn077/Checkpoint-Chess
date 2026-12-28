import {
  applyMove,
  finalEvaluation,
  type MoveRating,
  type PlayedMove,
  type PositionAnalysis,
  rateMove,
} from "@checkpoint-chess/chess-core";
import { analyzePosition } from "@/features/evaluation";
import {
  ALL_RATINGS,
  findMoveStats,
  MIN_RELIABLE_GAMES,
} from "@/features/move-stats";

/** Who didn't answer, so that the line can't go on. */
export type LineProblem = "noStats" | "noEngine";

type MainMove =
  { ok: true; value: PlayedMove } | { ok: false; problem: LineProblem };

/** The part of the players, from 0 to 1, that a main line's move needs. */
const MIN_MAIN_SHARE = 0.05;

/** A main line has no moves that Stockfish finds worse than these. */
const SOUND_RATINGS: MoveRating[] = ["best", "good"];

/**
 * The move a main line goes on with: the most played one that Stockfish finds
 * good, or Stockfish's own choice where people play no such move. The game must
 * not be over.
 */
export async function chooseMainMove(
  fen: string,
  signal: AbortSignal,
): Promise<MainMove> {
  const stats = await findMoveStats(fen, signal, ALL_RATINGS);
  if (!stats) return { ok: false, problem: "noStats" };
  const before = await analyzePosition(fen, signal);
  if (!before) return { ok: false, problem: "noEngine" };

  const { gameCount } = stats;
  const popular =
    gameCount < MIN_RELIABLE_GAMES
      ? []
      : stats.moves
          .filter((move) => move.gameCount / gameCount >= MIN_MAIN_SHARE)
          .sort((a, b) => b.gameCount - a.gameCount);
  for (const { san } of [...popular, { san: before.bestMove }]) {
    const move = applyMove(fen, san);
    if (!move.ok) continue;
    const isSound = await checkMove(move.value, before, signal);
    if (isSound === null) return { ok: false, problem: "noEngine" };
    if (isSound) return move;
  }
  return { ok: false, problem: "noEngine" };
}

/** Whether Stockfish finds a move good. Null if it doesn't answer. */
async function checkMove(
  move: PlayedMove,
  before: PositionAnalysis,
  signal: AbortSignal,
): Promise<boolean | null> {
  const after =
    finalEvaluation(move.fenAfter) ??
    (await analyzePosition(move.fenAfter, signal))?.evaluation;
  if (!after) return null;
  const rating = rateMove({ move, before, after, isOpeningMove: false });
  return SOUND_RATINGS.includes(rating);
}
