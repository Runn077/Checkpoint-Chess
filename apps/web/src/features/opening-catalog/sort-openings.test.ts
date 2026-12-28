import { expect, it } from "vitest";
import { type SortOrder, sortOpenings } from "./sort-openings";

/** The most played first. */
const OPENINGS = ["Sicilian Defense", "Réti Opening", "Ruy Lopez"].map(
  (name) => ({ name, moves: ["e4"], lines: [] }),
);

it.each<[string, SortOrder, string[]]>([
  [
    "most played first",
    { by: "top", isAscending: false },
    ["Sicilian Defense", "Réti Opening", "Ruy Lopez"],
  ],
  [
    "least played first",
    { by: "top", isAscending: true },
    ["Ruy Lopez", "Réti Opening", "Sicilian Defense"],
  ],
  [
    "from A to Z, with accents in place",
    { by: "name", isAscending: true },
    ["Réti Opening", "Ruy Lopez", "Sicilian Defense"],
  ],
  [
    "from Z to A",
    { by: "name", isAscending: false },
    ["Sicilian Defense", "Ruy Lopez", "Réti Opening"],
  ],
])("sorts %s", (_case, order, names) => {
  expect(sortOpenings(OPENINGS, order).map(({ name }) => name)).toEqual(names);
});
