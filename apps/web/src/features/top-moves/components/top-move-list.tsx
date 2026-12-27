import { Button } from "@checkpoint-chess/ui/components/button";
import type { ReactNode } from "react";
import { useBestMove } from "@/features/best-move";
import { useEvaluationStore } from "@/features/evaluation";
import { TOP_MOVE_COUNT } from "../constants";
import { useTopMoves } from "../hooks/use-top-moves";
import { useOtherLinesStore } from "../store";
import { TopMoveRow } from "./top-move-row";

/** The best moves, or one line on why there are none. */
export function TopMoveList({ onPlay }: { onPlay: () => void }) {
  const state = useTopMoves();
  const { arrow } = useBestMove();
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
                <TopMoveRow
                  key={topMove.move.san}
                  topMove={topMove}
                  isShown={topMove.move.san === arrow?.san}
                  onPlay={onPlay}
                />
              ))}
            </ol>
          )}
          {state.isAnalyzing && <TextRow>Analyzing</TextRow>}
        </Rows>
      );
  }
}

/** As tall as a full list, so what is below doesn't jump. */
function Rows({ children }: { children: ReactNode }) {
  return (
    <div className="grid pb-1 *:col-start-1 *:row-start-1">
      <div aria-hidden="true" className="invisible">
        {Array.from({ length: TOP_MOVE_COUNT }, (_, row) => row).map((row) => (
          <TextRow key={row} />
        ))}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <Rows>
      <TextRow>{children}</TextRow>
    </Rows>
  );
}

/** Text as tall as one of the moves, which are buttons. */
function TextRow({ children }: { children?: ReactNode }) {
  return (
    <p className="flex min-h-8 items-center px-2 text-muted-foreground pointer-coarse:min-h-11">
      {children}
    </p>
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
      <div role="alert" className="flex flex-wrap items-center gap-2 px-2">
        <p className="text-destructive">Couldn't find the top moves.</p>
        <Button variant="secondary" onClick={retry}>
          Try again
        </Button>
      </div>
    </Rows>
  );
}
