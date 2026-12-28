import { expect, it } from "vitest";
import { openingHighlights } from "./opening-highlights";
import type { OpeningResult } from "./openings";

function opening(
  name: string,
  gameCount: number,
  winRate: number | null,
): OpeningResult {
  return { side: "white", name, gameCount, winRate, usualLine: "e4 e5" };
}

function namesOf(openings: OpeningResult[]) {
  const highlights = openingHighlights(openings);
  return highlights && [highlights.best.name, highlights.worst.name];
}

it("finds the openings that go best and worst", () => {
  expect(
    namesOf([
      opening("Italian Game", 100, 0.5),
      opening("London System", 100, 0.6),
      opening("Vienna Game", 100, 0.4),
    ]),
  ).toEqual(["London System", "Vienna Game"]);
});

it("trusts many games more than a streak in a few", () => {
  expect(
    namesOf([
      opening("London System", 200, 0.65),
      opening("Grob Opening", 10, 0.7),
      opening("Vienna Game", 200, 0.35),
      opening("Polish Opening", 10, 0.3),
    ]),
  ).toEqual(["London System", "Vienna Game"]);
});

it("leaves out openings with too few games for a win rate", () => {
  expect(
    namesOf([
      opening("London System", 50, 0.6),
      opening("Vienna Game", 50, 0.4),
      opening("Grob Opening", 3, null),
    ]),
  ).toEqual(["London System", "Vienna Game"]);
});

it("has nothing to compare with fewer than two openings", () => {
  expect(namesOf([])).toBeNull();
  expect(
    namesOf([
      opening("London System", 50, 0.6),
      opening("Grob Opening", 3, null),
    ]),
  ).toBeNull();
});

it("picks none when all openings go equally well", () => {
  expect(
    namesOf([
      opening("London System", 20, 0.5),
      opening("Vienna Game", 40, 0.5),
    ]),
  ).toBeNull();
});
