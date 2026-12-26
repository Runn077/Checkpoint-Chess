import { describe, expect, it } from "vitest";
import { gameCountWords, shareWords } from "./stats-words";

describe("shareWords", () => {
  it.each([
    [0.523, "52%"],
    [1, "100%"],
    [0.01, "1%"],
    [0.004, "<1%"],
    [0, "<1%"],
  ])("writes %d as %s", (share, words) => {
    expect(shareWords(share)).toBe(words);
  });
});

describe("gameCountWords", () => {
  it.each([
    [0, "No Lichess games here at these ratings"],
    [1, "Only 1 Lichess game here, so a rough guide"],
    [99, "Only 99 Lichess games here, so a rough guide"],
    [1_234_567, "How often each move is played in 1.2M Lichess games"],
  ])("describes %d games", (gameCount, words) => {
    expect(gameCountWords({ gameCount, moves: [] })).toBe(words);
  });
});
