import { describe, expect, it } from "vitest";
import {
  groupOpenings,
  groupVariations,
  type OpeningGroup,
} from "./opening-groups";

function line(name: string, moves = "e4") {
  return { name, moves: moves.split(" ") };
}

function namesOf(groups: OpeningGroup[]) {
  return groups.map(({ name }) => name);
}

/** The variations of the first opening in some lines. */
function variationNames(names: string[]) {
  const [opening] = groupOpenings(names.map((name) => line(name)));
  return opening ? namesOf(groupVariations(opening)) : [];
}

describe("groupOpenings", () => {
  it("puts an opening's variations in one group, most lines first", () => {
    const openings = groupOpenings([
      line("French Defense"),
      line("Italian Game"),
      line("Italian Game: Evans Gambit"),
      line("Polish Opening, with d5"),
      line("Italian Game: Evans Gambit, Main Line"),
    ]);
    expect(namesOf(openings)).toEqual([
      "Italian Game",
      "French Defense",
      "Polish Opening",
    ]);
  });

  it("has the shortest way into the opening", () => {
    const [french] = groupOpenings([
      line("French Defense", "e4 e6 d4 d5"),
      line("French Defense", "e4 e6"),
    ]);
    expect(french?.moves).toEqual(["e4", "e6"]);
  });

  it("puts an accepted gambit with the gambit", () => {
    const openings = groupOpenings([
      line("Queen's Gambit"),
      line("Queen's Gambit Accepted: Old Variation"),
    ]);
    expect(namesOf(openings)).toEqual(["Queen's Gambit"]);
  });

  it("keeps an accepted gambit whose gambit isn't listed", () => {
    const openings = groupOpenings([line("Elephant Gambit Accepted")]);
    expect(namesOf(openings)).toEqual(["Elephant Gambit Accepted"]);
  });
});

describe("groupVariations", () => {
  it("leaves out the opening's own lines and joins the finer ones", () => {
    expect(
      variationNames([
        "Italian Game",
        "Italian Game: Scotch Gambit",
        "Italian Game: Evans Gambit",
        "Italian Game: Evans Gambit, Main Line",
        "Italian Game: Evans Gambit Accepted",
      ]),
    ).toEqual(["Evans Gambit", "Scotch Gambit"]);
  });

  it("says whether a gambit's variations are accepted or declined", () => {
    expect(
      variationNames([
        "Queen's Gambit",
        "Queen's Gambit Declined",
        "Queen's Gambit Declined: Exchange Variation",
        "Queen's Gambit Accepted: Old Variation",
      ]),
    ).toEqual([
      "Declined",
      "Declined: Exchange Variation",
      "Accepted: Old Variation",
    ]);
  });
});
