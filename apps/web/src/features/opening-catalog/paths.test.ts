import { expect, it } from "vitest";
import { openingPath, variationPath } from "./paths";

it("keeps the role in the address only for playing against an opening", () => {
  expect(openingPath("Italian Game")).toBe("/openings/italian-game");
  expect(openingPath("Italian Game", "against")).toBe(
    "/openings/italian-game?play=against",
  );
  expect(variationPath("Italian Game", "Evans Gambit", "learn")).toBe(
    "/openings/italian-game/evans-gambit",
  );
  expect(variationPath("Italian Game", "Evans Gambit", "against")).toBe(
    "/openings/italian-game/evans-gambit?play=against",
  );
});
