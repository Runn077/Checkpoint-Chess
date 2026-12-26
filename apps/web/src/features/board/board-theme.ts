import type { Move } from "@checkpoint-chess/chess-core";
import {
  type ChessboardOptions,
  defaultAlphaNotationStyle,
  defaultArrowOptions,
  defaultNumericNotationStyle,
} from "react-chessboard";

const COORDINATE_FONT_SIZE = "var(--text-xs)";
const DROP_SQUARE_RING = "inset 0 0 0 2px var(--primary)";

/** A move to point out on the board. */
export type BoardArrow = Pick<Move, "from" | "to">;

/**
 * react-chessboard takes style objects, not class names, so our color tokens
 * are passed to it here as CSS variables.
 */
export const boardTheme = {
  lightSquareStyle: { backgroundColor: "var(--board-light)" },
  darkSquareStyle: { backgroundColor: "var(--board-dark)" },
  dropSquareStyle: { boxShadow: DROP_SQUARE_RING },
  lightSquareNotationStyle: { color: "var(--background)" },
  darkSquareNotationStyle: { color: "var(--foreground)" },
  alphaNotationStyle: {
    ...defaultAlphaNotationStyle,
    fontSize: COORDINATE_FONT_SIZE,
  },
  numericNotationStyle: {
    ...defaultNumericNotationStyle,
    fontSize: COORDINATE_FONT_SIZE,
  },
  // The color token is already see-through.
  arrowOptions: { ...defaultArrowOptions, opacity: 1 },
} satisfies ChessboardOptions;

/** The arrows in the form react-chessboard takes. */
export function themedArrows(arrows: BoardArrow[]) {
  return arrows.map(({ from, to }) => ({
    startSquare: from,
    endSquare: to,
    color: "var(--board-arrow)",
  }));
}
