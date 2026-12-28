import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { lineWords } from "@/features/opening-catalog";

type PlayedLineProps = { moves: PlayedMove[] };

/** The moves on the board in standard notation. Nothing before the first one. */
export function PlayedLine({ moves }: PlayedLineProps) {
  if (moves.length === 0) return null;
  return (
    <p className="font-mono text-muted-foreground">
      {lineWords(moves.map(({ san }) => san))}
    </p>
  );
}
