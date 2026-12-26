import { describe, expect, it } from "vitest";
import { stepTo } from "./key-steps";

const PLACE = { moveCount: 5, lastMoveCount: 10, mistakes: [2, 5, 8] };

describe("stepTo", () => {
  it.each([
    ["ArrowLeft", 4],
    ["ArrowRight", 6],
    ["Home", 0],
    ["End", 10],
    ["PageUp", 2],
    ["PageDown", 8],
    ["a", null],
  ])("%s goes to %s", (key, target) => {
    expect(stepTo(key, PLACE)).toBe(target);
  });

  it("stays inside the game and at the last mistake", () => {
    expect(stepTo("ArrowRight", { ...PLACE, moveCount: 10 })).toBe(10);
    expect(stepTo("ArrowLeft", { ...PLACE, moveCount: 0 })).toBe(0);
    expect(stepTo("PageDown", { ...PLACE, moveCount: 8 })).toBe(8);
  });
});
