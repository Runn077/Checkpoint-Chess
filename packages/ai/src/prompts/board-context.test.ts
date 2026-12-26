import { describePosition } from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import { boardContext } from "./board-context";

const CHECKMATE_FEN =
  "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";

describe("boardContext", () => {
  it("tells the AI the position, the moves so far and what is legal", () => {
    const position = describePosition(CHECKMATE_FEN);
    if (!position.ok) throw new Error(position.error);

    const moves = [
      { san: "f3", isAiMove: false },
      { san: "e5", isAiMove: true },
      { san: "g4", isAiMove: false },
      { san: "Qh4#", isAiMove: true },
    ];
    const board = {
      fen: CHECKMATE_FEN,
      moves,
      aiSide: "black",
      isAiPaused: true,
    } as const;
    expect(boardContext(board, position.value)).toBe(`Current board
FEN: ${CHECKMATE_FEN}
Side to move: White
You play: Black (paused by the user)
Status: checkmate
Moves so far: f3 e5 (Stockfish) g4 Qh4# (Stockfish)
Legal moves: none`);
  });
});
