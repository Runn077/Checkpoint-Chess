import { describe, expect, it } from "vitest";
import {
  fullStrengthPosition,
  positionToRating,
  RATING_STEP,
  ratingToPosition,
} from "./rating-scale";

const LIMITS = { min: 1320, max: 3190 };

describe("rating scale", () => {
  it.each([LIMITS.min, 1500, LIMITS.max, null])(
    "gives %s back after placing it on the slider",
    (rating) => {
      const position = ratingToPosition(rating, LIMITS);
      expect(positionToRating(position, LIMITS)).toBe(rating);
    },
  );

  it("ends on a whole step when the limits don't fit the steps", () => {
    const limits = { min: 1320, max: 3195 };
    const end = fullStrengthPosition(limits);
    expect((end - limits.min) % RATING_STEP).toBe(0);
    expect(positionToRating(end, limits)).toBeNull();
  });
});
