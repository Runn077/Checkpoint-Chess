import { Button } from "@chess-chat/ui/components/button";
import { useEffect, useRef } from "react";
import type { GameMove } from "@/features/board";

type MoveButtonProps = {
  move: GameMove;
  /** Whether the board shows the position right after this move. */
  isCurrent: boolean;
  /** Whether the move was taken back and can still be played again. */
  isTakenBack: boolean;
  onSelect: () => void;
};

/** One move in the list. It scrolls into view when the board reaches it. */
export function MoveButton({
  move,
  isCurrent,
  isTakenBack,
  onSelect,
}: MoveButtonProps) {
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
      aria-label={move.label}
      aria-current={isCurrent}
      onClick={onSelect}
      className="scroll-my-2"
    >
      <span className={isTakenBack ? "text-muted-foreground" : undefined}>
        {move.san}
      </span>
    </Button>
  );
}
