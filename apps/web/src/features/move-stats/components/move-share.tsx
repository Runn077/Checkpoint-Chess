import { shareWords } from "../stats-words";

type MoveShareProps = {
  /** The part of the games that went on with the move, from 0 to 1. */
  share: number;
};

/** How often a move is played, as a percentage. */
export function MoveShare({ share }: MoveShareProps) {
  return (
    <span className="font-normal text-muted-foreground tabular-nums">
      {shareWords(share)}
    </span>
  );
}
