import type { LegalTarget, Move } from "@checkpoint-chess/chess-core";
import type { CSSProperties } from "react";

// Sizes are a share of the distance from the square's center to its edge.
const DOT_RADIUS = "30%";
const RING_INNER_RADIUS = "84%";

const LIGHT_LAST_MOVE_STYLE = {
  backgroundColor: "var(--board-light-last-move)",
};
const DARK_LAST_MOVE_STYLE = { backgroundColor: "var(--board-dark-last-move)" };
const SELECTED_STYLE = { backgroundColor: "var(--board-selected)" };
const DOT_STYLE = {
  backgroundImage: `radial-gradient(closest-side, var(--board-legal) ${DOT_RADIUS}, transparent ${DOT_RADIUS})`,
};
const RING_STYLE = {
  backgroundImage: `radial-gradient(closest-side, transparent ${RING_INNER_RADIUS}, var(--board-legal) ${RING_INNER_RADIUS} 100%, transparent 100%)`,
};

type Highlights = {
  /** Undefined before the first move. */
  lastMove: Pick<Move, "from" | "to"> | undefined;
  selectedSquare: string | null;
  targets: LegalTarget[];
};

/** The style of each highlighted square, in the form react-chessboard takes. */
export function squareHighlights({
  lastMove,
  selectedSquare,
  targets,
}: Highlights) {
  const styles: Record<string, CSSProperties> = {};

  if (lastMove) {
    styles[lastMove.from] = lastMoveStyle(lastMove.from);
    styles[lastMove.to] = lastMoveStyle(lastMove.to);
  }
  if (selectedSquare) {
    styles[selectedSquare] = SELECTED_STYLE;
  }
  for (const { square, isCapture } of targets) {
    // Keep the last-move color when that square can also be captured on.
    styles[square] = {
      ...styles[square],
      ...(isCapture ? RING_STYLE : DOT_STYLE),
    };
  }
  return styles;
}

function lastMoveStyle(square: string) {
  return isLightSquare(square) ? LIGHT_LAST_MOVE_STYLE : DARK_LAST_MOVE_STYLE;
}

/** Colors alternate, and a1 is dark. */
function isLightSquare(square: string) {
  const [file = "", rank = ""] = square;
  return (file.charCodeAt(0) + Number(rank)) % 2 === 1;
}
