import { expect, it } from "vitest";
import { parsePlayRole, sideToPlay } from "./play-role";

it.each([
  ["against", "against"],
  ["learn", "learn"],
  ["both", "learn"],
  [null, "learn"],
])("reads %j as %s", (text, role) => {
  expect(parsePlayRole(text)).toBe(role);
});

it("gives the person the side that chose the opening, or the other one", () => {
  const french = ["e4", "e6"];
  expect(sideToPlay(french, "learn")).toBe("black");
  expect(sideToPlay(french, "against")).toBe("white");
});
