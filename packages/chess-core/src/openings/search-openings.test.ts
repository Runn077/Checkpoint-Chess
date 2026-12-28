import { expect, it } from "vitest";
import { groupOpenings } from "./opening-groups";
import { searchOpenings } from "./search-openings";

const OPENINGS = groupOpenings(
  [
    "Sicilian Defense",
    "Sicilian Defense: Najdorf Variation",
    "Sicilian Defense: French Variation",
    "French Defense",
    "Réti Opening",
  ].map((name) => ({ name, moves: ["e4"] })),
);

it.each([
  ["an unfinished word", "sicil", ["Sicilian Defense"]],
  ["a name without its accent", "reti", ["Réti Opening"]],
  ["the name of a variation", "najdorf", ["Sicilian Defense"]],
  [
    "an opening's own name before a variation's",
    "french",
    ["French Defense", "Sicilian Defense"],
  ],
  ["nothing for unknown words", "french najdorf", []],
  ["nothing without words", " ", []],
])("finds %s", (_case, query, names) => {
  expect(searchOpenings(OPENINGS, query).map(({ name }) => name)).toEqual(
    names,
  );
});
