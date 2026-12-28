import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useEvaluation } from "../hooks/use-evaluation";
import { EvaluationBar } from "./evaluation-bar";

type LineEvaluationBarProps = {
  /** The moves to the position, from the start of the game. */
  moves: PlayedMove[];
  /** The side at the bottom of the board. */
  side: "white" | "black";
};

/** The evaluation bar of a position. It only shows what Stockfish has found. */
export function LineEvaluationBar({ moves, side }: LineEvaluationBarProps) {
  return <EvaluationBar evaluation={useEvaluation(moves)} side={side} />;
}
