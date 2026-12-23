import {
  type ChessboardOptions,
  defaultAlphaNotationStyle,
  defaultNumericNotationStyle,
} from "react-chessboard";

const COORDINATE_FONT_SIZE = "var(--text-xs)";

/**
 * react-chessboard takes style objects, not class names, so our color tokens
 * are passed to it here as CSS variables.
 */
export const boardTheme = {
  lightSquareStyle: { backgroundColor: "var(--board-light)" },
  darkSquareStyle: { backgroundColor: "var(--board-dark)" },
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
} satisfies ChessboardOptions;
