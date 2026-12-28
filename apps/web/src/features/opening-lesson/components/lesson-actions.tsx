import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";

type LessonActionsProps = {
  /** Null if it isn't the person's turn. */
  moveToFind: PlayedMove | null;
  isHintShown: boolean;
  isFinished: boolean;
  canStartOver: boolean;
  onToggleHint: () => void;
  onStartOver: () => void;
};

/** The hint, and a way back to the start of the line. */
export function LessonActions({
  moveToFind,
  isHintShown,
  isFinished,
  canStartOver,
  onToggleHint,
  onStartOver,
}: LessonActionsProps) {
  if (isFinished) {
    return (
      <Button onClick={onStartOver} className="self-start">
        Practice again
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" disabled={!moveToFind} onClick={onToggleHint}>
        {isHintShown ? "Hide hint" : "Show hint"}
      </Button>
      <Button
        variant="secondary"
        disabled={!canStartOver}
        onClick={onStartOver}
      >
        Start over
      </Button>
      {/* Says what the arrow shows to people who can't see it. */}
      <span role="status" className="sr-only">
        {isHintShown && moveToFind && `Hint: ${moveToFind.label}`}
      </span>
    </div>
  );
}
