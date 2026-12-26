import { expect, it } from "vitest";
import { openingRole } from "./opening-role";

it.each([
  ["London System", "white"],
  ["Ruy Lopez Opening", "white"],
  ["Queens Gambit", "white"],
  ["Closed Sicilian Defense", "white"],
  ["Sicilian Defense", "black"],
  ["Indian Game", "black"],
  ["Benko Gambit", "black"],
  ["Blumenfeld Countergambit", "black"],
  ["Queens Gambit Declined", "black"],
  ["Kings Gambit Accepted", "black"],
  ["Benko Gambit Accepted", "white"],
] as const)("knows that the %s is the choice of %s", (name, side) => {
  const otherSide = side === "white" ? "black" : "white";
  expect(openingRole({ name, side })).toBe("plays");
  expect(openingRole({ name, side: otherSide })).toBe("faces");
});

it("counts an opening that both sides choose as the player's own", () => {
  const name = "Four Knights Game";
  expect(openingRole({ name, side: "white" })).toBe("plays");
  expect(openingRole({ name, side: "black" })).toBe("plays");
});
