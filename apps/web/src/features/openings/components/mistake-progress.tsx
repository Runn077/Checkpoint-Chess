import { Button } from "@checkpoint-chess/ui/components/button";
import { useGameStore } from "@/features/board";
import { mistakeShare } from "../met-mistakes";
import type { MetMistakes } from "../store";

type MistakeProgressProps = { metMistakes: MetMistakes };

/** What to do once the opponent has made a common mistake. */
export function MistakeProgress({ metMistakes }: MistakeProgressProps) {
  const lastMove = useGameStore((state) => state.moves.at(-1));
  const startNewGame = useGameStore((state) => state.startNewGame);
  const isUnanswered = mistakeShare(metMistakes, lastMove) !== null;

  return (
    // One row, because the chat below it has little room on phones.
    <div className="flex items-center justify-between gap-2">
      <p role="status">
        {isUnanswered
          ? "Find the reply that punishes this mistake."
          : "Play on, or start over for another mistake."}
      </p>
      <Button variant="secondary" onClick={startNewGame} className="shrink-0">
        Start over
      </Button>
    </div>
  );
}
