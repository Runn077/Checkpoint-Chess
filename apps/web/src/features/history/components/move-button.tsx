import { Button } from "@checkpoint-chess/ui/components/button";
import { useEffect, useRef } from "react";
import type { GameMove } from "@/features/board";
import { RatingMark, ratingLook, useMoveRating } from "@/features/ratings";

type MoveButtonProps = {
  move: GameMove;
  /** Whether the board shows the position right after this move. */
  isCurrent: boolean;
  /** Whether the move was taken back and can still be played again. */
  isTakenBack: boolean;
  /** Whether to show the move's number, for moves outside the numbered rows. */
  isNumbered?: boolean;
  onSelect: () => void;
};

/**
 * One move in the list, with its rating. It scrolls into view when the board
 * reaches it.
 */
export function MoveButton({
  move,
  isCurrent,
  isTakenBack,
  isNumbered = false,
  onSelect,
}: MoveButtonProps) {
  const rating = useMoveRating(move);
  const { name, description } = ratingLook(rating);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isCurrent) return;
    buttonRef.current?.scrollIntoView({ block: "nearest" });
  }, [isCurrent]);

  return (
    <Button
      ref={buttonRef}
      variant={isCurrent ? "current" : "ghost"}
      size="compact"
      aria-label={name ? `${move.label}, ${name}` : move.label}
      title={description ? `${name}: ${description}` : undefined}
      aria-current={isCurrent}
      onClick={onSelect}
      className={`scroll-my-2 gap-1 ${isTakenBack ? "text-muted-foreground" : ""}`}
    >
      {isNumbered ? move.label : move.san}
      <RatingMark rating={rating} />
    </Button>
  );
}
