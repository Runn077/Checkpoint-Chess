import { expect, it } from "vitest";
import { resultWords } from "./result-words";

it("says how the game ended for the person", () => {
  const mate = { winner: "white", reason: "checkmate" } as const;
  expect(resultWords(mate, "white")).toBe("You won by checkmate.");
  expect(resultWords(mate, "black")).toBe("You lost by checkmate.");
  const draw = { winner: null, reason: "stalemate" } as const;
  expect(resultWords(draw, "white")).toMatch(/^Draw/);
});
