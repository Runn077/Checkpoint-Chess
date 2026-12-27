import { Button } from "@checkpoint-chess/ui/components/button";
import type { ReactNode } from "react";
import { useEvaluationStore } from "@/features/evaluation";
import { TOP_MOVE_COUNT } from "../constants";
import { useTopMoves } from "../hooks/use-top-moves";
import { useOtherLinesStore } from "../store";
import { TopMoveRow } from "./top-move-row";

/** The best moves, or one line on why there are none. */
export function TopMoveList() {
  const state = useTopMoves();
  switch (state.kind) {
    case "over":
      return <Note>The game is over.</Note>;
    case "ai-turn":
      return <Note>Waiting for the AI's move</Note>;
    case "failed":
      return <Failure />;
    case "moves":
      return (
        <Rows>
          {state.moves.length > 0 && (
            <ol>
              {state.moves.map((topMove) => (
                <TopMoveRow key={topMove.move.san} topMove={topMove} />
              ))}
            </ol>
          )}
          {state.isAnalyzing && (
            <p className="text-muted-foreground">Analyzing</p>
          )}
        </Rows>
      );
  }
}

/** As tall as a full list, so what is below doesn't jump. */
function Rows({ children }: { children: ReactNode }) {
  return (
    <div className="grid pb-1 pl-2 *:col-start-1 *:row-start-1">
      <div aria-hidden="true" className="invisible">
        {Array.from({ length: TOP_MOVE_COUNT }, (_, row) => row).map((row) => (
          <p key={row}>&nbsp;</p>
        ))}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <Rows>
      <p className="text-muted-foreground">{children}</p>
    </Rows>
  );
}

function Failure() {
  const retryBest = useEvaluationStore((state) => state.retryFailed);
  const retryOthers = useOtherLinesStore((state) => state.retryFailed);

  function retry() {
    retryBest();
    retryOthers();
  }

  return (
    <Rows>
      <div role="alert" className="flex flex-wrap items-center gap-2">
        <p className="text-destructive">Couldn't find the top moves.</p>
        <Button variant="secondary" onClick={retry}>
          Try again
        </Button>
      </div>
    </Rows>
  );
}
