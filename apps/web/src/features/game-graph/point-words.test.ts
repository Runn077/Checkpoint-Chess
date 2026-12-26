import { describe, expect, it } from "vitest";
import { graphPoint } from "./graph-point-fixture";
import { describePoint } from "./point-words";

describe("describePoint", () => {
  it("names the move, its rating and who is ahead", () => {
    const point = graphPoint({
      label: "3. Bc4",
      rating: "blunder",
      evaluation: { kind: "score", centipawns: -200 },
    });
    expect(describePoint(point)).toBe(
      "3. Bc4, Blunder, Black is ahead by 2.0 pawns",
    );
  });

  it("leaves out what isn't known", () => {
    expect(describePoint(graphPoint({ evaluation: null }))).toBe("Start");
  });
});
