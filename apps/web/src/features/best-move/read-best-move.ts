import {
  type AiSide,
  applyMove,
  isAiTurn,
  isGameOver,
  type PlayedMove,
  type PositionAnalysis,
} from "@checkpoint-chess/chess-core";
import { activeAiSide, type GameMove } from "@/features/board";
import type { AskedMove } from "./store";

type Game = {
  fen: string;
  moves: GameMove[];
  aiSide: AiSide;
  isAiPaused: boolean;
};

type Analyses = {
  analyses: ReadonlyMap<string, PositionAnalysis>;
  failedFens: ReadonlySet<string>;
};

export type BestMove = {
  /** Whether there is a move to find for the person. */
  canShow: boolean;
  /** Whether the person wants to see it in this position. */
  isShown: boolean;
  /** The move to show. Null if it is hidden or Stockfish is still busy. */
  move: PlayedMove | null;
  /** The move to draw an arrow for: the best one, or another one they chose. */
  arrow: PlayedMove | null;
};

/**
 * The best move on the board, from the full-strength analysis that the
 * evaluation bar and the move ratings use too.
 */
export function readBestMove(
  game: Game,
  { analyses, failedFens }: Analyses,
  asked: AskedMove | null,
): BestMove {
  const { fen, moves } = game;
  const canShow =
    !isGameOver(fen) &&
    !isAiTurn(fen, activeAiSide(game)) &&
    !failedFens.has(fen);
  const wanted = canShow && asked?.after === moves ? asked : null;
  if (!wanted) return { canShow, isShown: false, move: null, arrow: null };

  const best = playIn(fen, analyses.get(fen)?.bestMove);
  const arrow = wanted.san === null ? best : playIn(fen, wanted.san);
  // Choosing the best move from a list is the same as asking for it.
  const isShown = wanted.san === null || wanted.san === best?.san;
  return { canShow, isShown, move: isShown ? best : null, arrow };
}

/** A move with its squares, or null if it is unknown or not legal. */
function playIn(fen: string, move: string | undefined): PlayedMove | null {
  const played = move === undefined ? null : applyMove(fen, move);
  return played?.ok ? played.value : null;
}
