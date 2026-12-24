import { describe, expect, it } from "vitest";
import { boardChanges } from "./board-changes";

describe("boardChanges", () => {
  it.each([
    ["nothing changed", ["e4"], ["e4"], [], []],
    ["moves were played", ["e4"], ["e4", "e5", "Nf3"], [], ["e5", "Nf3"]],
    ["moves were undone", ["e4", "e5", "Nf3"], ["e4"], ["e5", "Nf3"], []],
    ["a move was replaced", ["e4", "e5"], ["e4", "c5"], ["e5"], ["c5"]],
    [
      "an early move was replaced",
      ["e4", "e5"],
      ["d4", "e5"],
      ["e4", "e5"],
      ["d4", "e5"],
    ],
  ])("reports when %s", (_name, before, after, takenBack, played) => {
    expect(boardChanges(before, after)).toEqual({ takenBack, played });
  });
});
