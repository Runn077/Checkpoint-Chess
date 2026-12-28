import type { KnownMove } from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { hideMove, showMove, useBestMove } from "@/features/best-move";

/** Points out the opening's next move on the board without playing it. */
export function HintButton({ move }: { move: KnownMove }) {
  const { canShow, arrow } = useBestMove();
  const isShown = arrow?.san === move.san;

  return (
    <>
      <Button
        variant="secondary"
        disabled={!canShow}
        onClick={() => (isShown ? hideMove() : showMove(move.san))}
      >
        {isShown ? "Hide hint" : "Show hint"}
      </Button>
      {/* Says what the arrow shows to people who can't see it. */}
      <span role="status" className="sr-only">
        {isShown && `Hint: ${move.label}`}
      </span>
    </>
  );
}
