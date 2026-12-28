import { expect, it } from "vitest";
import { boardSquares } from "./board-squares";
import { STARTING_FEN } from "./starting-fen";

const squares = boardSquares(STARTING_FEN);

it("lists all squares from White's far left to near right", () => {
  expect(squares).toHaveLength(64);
  expect(squares[0]).toEqual({ square: "a8", isLight: true, piece: "bR" });
  expect(squares.at(-1)).toEqual({ square: "h1", isLight: true, piece: "wR" });
});

it("says which squares are dark or empty", () => {
  expect(squares.find(({ square }) => square === "a1")).toEqual({
    square: "a1",
    isLight: false,
    piece: "wR",
  });
  expect(squares.find(({ square }) => square === "e4")).toEqual({
    square: "e4",
    isLight: true,
    piece: null,
  });
});
