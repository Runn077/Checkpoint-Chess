import { describe, expect, it } from "vitest";
import { findOpening } from "./find-opening";

const LINES = [
  "Modern Defense: Two Knights Variation",
  "Italian Game: Two Knights Defense",
  "Italian Game: Two Knights Defense, Fried Liver Attack",
  "Caro-Kann Defense",
  "Queen's Gambit",
  "Réti Opening",
].map((name) => ({ name, moves: ["e4"] }));

describe("findOpening", () => {
  it.each([
    ["the full name", "Caro-Kann Defense", "Caro-Kann Defense"],
    ["part of a name", "fried liver", LINES[2]?.name],
    ["a name without its punctuation", "caro kann", "Caro-Kann Defense"],
    ["a name without its apostrophe", "Queens Gambit", "Queen's Gambit"],
    ["a name without its accent", "Reti Opening", "Réti Opening"],
    [
      "the most general name with the words side by side",
      "Two Knights Defense",
      "Italian Game: Two Knights Defense",
    ],
  ])("finds %s", (_case, query, name) => {
    expect(findOpening(LINES, query)).toEqual({ ok: true, value: name });
  });

  it.each(["Bongcloud", "", "?"])("finds nothing for %j", (query) => {
    expect(findOpening(LINES, query)).toMatchObject({ ok: false });
  });
});
