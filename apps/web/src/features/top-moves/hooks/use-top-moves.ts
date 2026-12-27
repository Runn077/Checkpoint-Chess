import { isAiTurn, isGameOver } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { activeAiSide, useGameStore } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { readTopMoves, type TopMove } from "../read-top-moves";
import { useOtherLinesStore } from "../store";
import { useFindOtherLines } from "./use-find-other-lines";

type TopMovesState =
  | { kind: "over" | "ai-turn" | "failed" }
  | {
      kind: "moves";
      moves: TopMove[];
      /** Whether Stockfish is still looking for more. */
      isAnalyzing: boolean;
    };

/** The best moves on the board. Finds them while the component is shown. */
export function useTopMoves(): TopMovesState {
  const fen = useGameStore((state) => state.fen);
  // The AI answers soon, so a search would only take time from it.
  const isAiNext = useGameStore((game) =>
    isAiTurn(game.fen, activeAiSide(game)),
  );
  const best = useEvaluationStore(({ analyses }) => analyses.get(fen));
  const hasBestFailed = useEvaluationStore((state) =>
    state.failedFens.has(fen),
  );
  const others = useOtherLinesStore(({ linesByFen }) => linesByFen.get(fen));
  const haveOthersFailed = useOtherLinesStore((state) =>
    state.failedFens.has(fen),
  );
  useFindOtherLines({
    fen,
    bestMove: isAiNext ? null : (best?.bestMove ?? null),
  });
  const moves = useMemo(
    () => (best ? readTopMoves(fen, best, others ?? []) : []),
    [fen, best, others],
  );

  if (isGameOver(fen)) return { kind: "over" };
  if (isAiNext) return { kind: "ai-turn" };
  if (hasBestFailed || haveOthersFailed) return { kind: "failed" };
  return { kind: "moves", moves, isAnalyzing: others === undefined };
}
