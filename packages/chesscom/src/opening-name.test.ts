import { expect, it } from "vitest";
import { openingName } from "./opening-name";

function nameOf(path: string) {
  return openingName(`https://www.chess.com/openings/${path}`);
}

it.each([
  ["French-Defense", "French Defense"],
  ["Sicilian-Defense-Kan-Knight-Variation...7.O-O-Bc5", "Sicilian Defense"],
  ["Trompowsky-Attack-2...d5-3.Nd2-Nbd7", "Trompowsky Attack"],
  ["Pirc-Defense...4.c3-Bg7", "Pirc Defense"],
  ["Four-Knights-Game-Scotch-Variation", "Four Knights Game"],
  ["Magnus-Sicilian-3...cxd4-4.Qxd4-Nc6", "Magnus Sicilian"],
])("reads %s as %s", (path, name) => {
  expect(nameOf(path)).toBe(name);
});

it("tells an accepted gambit from a declined one", () => {
  expect(nameOf("Queens-Gambit-Accepted-3.e4")).toBe("Queens Gambit Accepted");
  expect(nameOf("Queens-Gambit-Declined-Exchange-Variation")).toBe(
    "Queens Gambit Declined",
  );
});

it("has no name for a game without a known opening", () => {
  expect(nameOf("Undefined")).toBeNull();
  expect(openingName(undefined)).toBeNull();
});
