import { describe, expect, it } from "vitest";
import { nearestRating, ratingInRange } from "./typed-rating";

const LIMITS = { min: 1320, max: 3190 };

describe("typed rating", () => {
  it.each([
    ["a rating in range", "1505", 1505, 1505],
    ["the lowest rating", "1320", 1320, 1320],
    ["a half-typed rating", "15", null, 1320],
    ["a rating that is too high", "9999", null, 3190],
    ["an empty box", "", null, null],
  ])("handles %s", (_name, digits, whileTyping, whenDone) => {
    expect(ratingInRange(digits, LIMITS)).toBe(whileTyping);
    expect(nearestRating(digits, LIMITS)).toBe(whenDone);
  });
});
