import {
  type AiSide,
  applyMove,
  isAiTurn,
  isGameOver,
  type PlayedMove,
  type PositionAnalysis,
} from "@checkpoint-chess/chess-core";
import { activeAiSide, type GameMove } from "@/features/board";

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
  /** Whether the person asked for it in this position. */
  isShown: boolean;
  /** The move to show. Null if it is hidden or Stockfish is still busy. */
  move: PlayedMove | null;
};

/**
 * The best move on the board, from the full-strength analysis that the
 * evaluation bar and the move ratings use too.
 */
export function readBestMove(
  game: Game,
  { analyses, failedFens }: Analyses,
  askedAfter: GameMove[] | null,
): BestMove {
  const { fen, moves } = game;
  const canShow =
    !isGameOver(fen) &&
    !isAiTurn(fen, activeAiSide(game)) &&
    !failedFens.has(fen);
  const isShown = canShow && moves === askedAfter;
  const bestMove = isShown ? analyses.get(fen)?.bestMove : undefined;
  const played = bestMove ? applyMove(fen, bestMove) : null;
  return { canShow, isShown, move: played?.ok ? played.value : null };
}
