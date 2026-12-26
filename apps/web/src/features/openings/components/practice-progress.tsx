import type { PracticeState } from "@checkpoint-chess/ai";
import { Button } from "@checkpoint-chess/ui/components/button";
import { useGameStore } from "@/features/board";
import { stopPractice, tryAgain } from "../practice";
import { nameMoves, whyQuestion } from "../practice-words";

type PracticeProgressProps = PracticeState & {
  onAsk: (question: string) => void;
  canAsk: boolean;
};

/** Says how the practice is going, with what the person can do next. */
export function PracticeProgress({
  opening,
  progress,
  onAsk,
  canAsk,
}: PracticeProgressProps) {
  const startNewGame = useGameStore((state) => state.startNewGame);

  switch (progress.status) {
    case "following":
      return (
        <p role="status" className="text-muted-foreground">
          Play the opening's moves.
        </p>
      );
    case "left": {
      const { playedLabel, knownMoves } = progress;
      return (
        <>
          <p role="status">
            <Moves>{playedLabel}</Moves> isn't one of the known moves here. This
            opening plays <Moves>{nameMoves(knownMoves)}</Moves>.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={tryAgain}>
              Try again
            </Button>
            <Button
              variant="secondary"
              disabled={!canAsk}
              onClick={() =>
                onAsk(whyQuestion(opening, knownMoves, playedLabel))
              }
            >
              Explain why
            </Button>
          </div>
        </>
      );
    }
    case "finished":
      return (
        <>
          <p role="status" className="text-success">
            You reached the end of the known moves.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={stopPractice}>
              Play on against Stockfish
            </Button>
            <Button variant="secondary" onClick={startNewGame}>
              Start over
            </Button>
          </div>
        </>
      );
  }
}

function Moves({ children }: { children: string }) {
  return <span className="font-mono">{children}</span>;
}
