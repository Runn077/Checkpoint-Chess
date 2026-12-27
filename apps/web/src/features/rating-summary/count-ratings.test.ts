import {
  applyMove,
  MOVE_RATINGS,
  type PlayedMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { expect, it } from "vitest";
import { countRatings } from "./count-ratings";

function play(sans: string[]): PlayedMove[] {
  let fen = STARTING_FEN;
  return sans.map((san) => {
    const move = applyMove(fen, san);
    if (!move.ok) throw new Error(move.error);
    fen = move.value.fenAfter;
    return move.value;
  });
}

it("counts each side's ratings on their own", () => {
  const moves = play(["e4", "e5", "Nf3", "Nc6", "Bc4"]);
  const counts = countRatings(moves, [
    "textbook",
    "textbook",
    "best",
    "blunder",
    "best",
  ]);
  expect(counts).toContainEqual({ rating: "textbook", white: 1, black: 1 });
  expect(counts).toContainEqual({ rating: "best", white: 2, black: 0 });
  expect(counts).toContainEqual({ rating: "blunder", white: 0, black: 1 });
});

it("lists every rating, and leaves out moves without one", () => {
  const counts = countRatings(play(["e4", "e5"]), ["analyzing", "unrated"]);
  expect(counts).toEqual(
    MOVE_RATINGS.map((rating) => ({ rating, white: 0, black: 0 })),
  );
});
