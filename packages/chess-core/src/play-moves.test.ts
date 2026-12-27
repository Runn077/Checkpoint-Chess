import { expect, it } from "vitest";
import { playMoves } from "./play-moves";
import { STARTING_FEN } from "./starting-fen";

it("plays an engine's moves in order", () => {
  const played = playMoves(STARTING_FEN, ["e2e4", "e7e5", "g1f3"]);
  expect(played.map(({ label }) => label)).toEqual([
    "1. e4",
    "1... e5",
    "2. Nf3",
  ]);
});

it("ends before a move that isn't legal", () => {
  const played = playMoves(STARTING_FEN, ["e2e4", "e2e4", "g1f3"]);
  expect(played.map(({ san }) => san)).toEqual(["e4"]);
});
