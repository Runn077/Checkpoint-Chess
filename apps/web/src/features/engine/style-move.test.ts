import { describe, expect, it } from "vitest";
import { styleMove } from "./style-move";
import { STYLE_PREFERENCES, type StylePreferences } from "./styles";

/** White can sacrifice the bishop on h7 with check, or play a quiet move. */
const FEN = "rnbq1rk1/pppnbppp/4p3/3pP3/3P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1";
const SACRIFICE = "d3h7";
const CASTLE = "e1g1";
const QUIET = "a2a3";
const { aggressive, solid, defensive } = STYLE_PREFERENCES;

function choose(
  picked: string,
  scores: Record<string, number>,
  preferences: StylePreferences | null,
) {
  if (!preferences) throw new Error("This style has no preferences.");
  const candidates = Object.entries(scores).map(([move, score]) => ({
    move,
    score,
  }));
  return styleMove(FEN, { picked, candidates, preferences });
}

describe("styleMove", () => {
  it("prefers a sacrifice with check when aggressive", () => {
    const scores = { [QUIET]: 50, [SACRIFICE]: 40 };
    expect(choose(QUIET, scores, aggressive)).toBe(SACRIFICE);
  });

  it("prefers a quiet move when solid", () => {
    const scores = { [QUIET]: 40, [SACRIFICE]: 50 };
    expect(choose(SACRIFICE, scores, solid)).toBe(QUIET);
  });

  it("brings its king to safety when defensive", () => {
    const scores = { [QUIET]: 50, [CASTLE]: 40 };
    expect(choose(QUIET, scores, defensive)).toBe(CASTLE);
  });

  it.each([
    ["worse", -350],
    ["better", 450],
  ])("doesn't swap to a much %s move", (_name, score) => {
    const scores = { [QUIET]: 50, [SACRIFICE]: score };
    expect(choose(QUIET, scores, aggressive)).toBe(QUIET);
  });

  it("keeps the picked move once the game is decided", () => {
    const scores = { [QUIET]: 900, [SACRIFICE]: 900 };
    expect(choose(QUIET, scores, aggressive)).toBe(QUIET);
  });

  it("keeps a move without a score", () => {
    const scores = { [SACRIFICE]: 40 };
    expect(choose(QUIET, scores, aggressive)).toBe(QUIET);
  });
});
