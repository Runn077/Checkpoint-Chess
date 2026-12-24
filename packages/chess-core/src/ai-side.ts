import { Chess, WHITE } from "chess.js";

/** Which side the AI can play. With "none", people move every piece. */
export const AI_SIDES = ["white", "black", "both", "none"] as const;

export type AiSide = (typeof AI_SIDES)[number];

/** Whether nobody can move, or the game is a draw. */
export function isGameOver(fen: string): boolean {
  return new Chess(fen).isGameOver();
}

/** Whether the next move is the AI's. Never once the game is over. */
export function isAiTurn(fen: string, aiSide: AiSide): boolean {
  if (aiSide === "none") return false;
  const chess = new Chess(fen);
  if (chess.isGameOver()) return false;
  const turn: AiSide = chess.turn() === WHITE ? "white" : "black";
  return aiSide === "both" || aiSide === turn;
}
