import { describe, expect, it } from "vitest";
import { parseMoveStatsRequest } from "./parse-move-stats-request";

const POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";

function parse(params: Record<string, string>) {
  return parseMoveStatsRequest(new URLSearchParams(params));
}

describe("parseMoveStatsRequest", () => {
  it("reads a position without move counters and a rating range", () => {
    expect(parse({ fen: POSITION, lowest: "0", highest: "1400" })).toEqual({
      ok: true,
      value: { fen: POSITION, ratingRange: { lowest: 0, highest: 1400 } },
    });
  });

  it.each([
    ["a position that isn't valid", { fen: "x", lowest: "0", highest: "0" }],
    ["a missing position", { lowest: "0", highest: "0" }],
    ["a missing rating", { fen: POSITION, highest: "1400" }],
    [
      "a rating between two groups",
      { fen: POSITION, lowest: "0", highest: "1500" },
    ],
    [
      "a range that is upside down",
      { fen: POSITION, lowest: "2000", highest: "1400" },
    ],
  ])("rejects %s", (_case, params) => {
    expect(parse(params)).toMatchObject({ ok: false });
  });
});
