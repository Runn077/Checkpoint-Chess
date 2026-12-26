import { isGameOver, type PlayedMove } from "@checkpoint-chess/chess-core";

type Game = {
  fen: string;
  /** Every move to rate, including taken back ones and a branch. */
  moves: PlayedMove[];
};

/**
 * The position Stockfish should look at next: the one on the board, then any
 * the game went through too quickly. Null if there is nothing left to do.
 */
export function nextFenToAnalyze(
  { fen, moves }: Game,
  isSettled: (fen: string) => boolean,
): string | null {
  const gameFens = moves.flatMap(({ fenBefore, fenAfter }) => [
    fenBefore,
    fenAfter,
  ]);
  // The rules decide a finished game, so Stockfish isn't asked about it.
  const isOpen = (candidate: string) =>
    !isSettled(candidate) && !isGameOver(candidate);
  return [fen, ...gameFens].find(isOpen) ?? null;
}
