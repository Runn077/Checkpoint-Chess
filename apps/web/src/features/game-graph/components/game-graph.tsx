// Next.js: this file runs in the browser because it follows the game.
"use client";

import { useState } from "react";
import { useGameLines, useGameStore } from "@/features/board";
import { useGraphPoints } from "../hooks/use-graph-points";
import { GraphPlot } from "./graph-plot";
import { PointDetails } from "./point-details";

/**
 * Who was winning through the game, with its biggest mistakes marked. Selecting
 * a place shows the position there. Without any moves it shows nothing.
 */
export function GameGraph() {
  const points = useGraphPoints();
  const { gameMoves, movesInGame } = useGameLines();
  const goToMove = useGameStore((state) => state.goToMove);
  const [pointedMoveCount, setPointedMoveCount] = useState<number | null>(null);
  const currentPoint = points[movesInGame];
  const shownPoint = points[pointedMoveCount ?? movesInGame] ?? currentPoint;
  if (points.length === 1 || !currentPoint || !shownPoint) return null;

  return (
    <section
      aria-label="Game graph"
      className="sticky top-0 z-10 flex shrink-0 bg-card flex-col gap-1 border-border border-b px-4 py-2"
    >
      <GraphPlot
        points={points}
        currentPoint={currentPoint}
        pointedMoveCount={pointedMoveCount}
        onPoint={setPointedMoveCount}
        onSelect={(moveCount) => goToMove(moveCount, gameMoves)}
      />
      <PointDetails point={shownPoint} />
    </section>
  );
}
