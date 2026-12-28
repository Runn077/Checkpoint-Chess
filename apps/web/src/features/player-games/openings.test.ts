import { expect, it } from "vitest";
import {
  gamesWithOpening,
  openingResults,
  openingText,
  parseOpeningText,
} from "./openings";
import { playerGame } from "./player-game-fixture";
import { MIN_GAMES_FOR_RATE } from "./player-stats";

const FRENCH = "French Defense";
const ITALIAN = "Italian Game";

it("tells the openings a player plays from the ones they face", () => {
  const games = [
    playerGame({ opening: ITALIAN }),
    playerGame({ opening: FRENCH, side: "black" }),
    playerGame({ opening: FRENCH, side: "black" }),
    playerGame({ opening: FRENCH }),
  ];
  expect(openingResults(games, "plays")).toMatchObject([
    { side: "black", name: FRENCH, gameCount: 2, winRate: null },
    { side: "white", name: ITALIAN, gameCount: 1, winRate: null },
  ]);
  expect(openingResults(games, "faces")).toMatchObject([
    { side: "white", name: FRENCH, gameCount: 1, winRate: null },
  ]);
});

it("gives a win rate once there are enough games", () => {
  const games = Array.from({ length: MIN_GAMES_FOR_RATE }, (_, index) =>
    playerGame({ opening: FRENCH, outcome: index % 2 ? "won" : "lost" }),
  );
  expect(openingResults(games, "faces")).toMatchObject([{ winRate: 0.5 }]);
});

it("says how the games with an opening usually start", () => {
  const games = [
    playerGame({ opening: FRENCH, pgn: "1. e4 e6 2. d4 d5 1-0" }),
    playerGame({ opening: FRENCH, pgn: "1. e4 e6 2. d4 d5 0-1" }),
    playerGame({ opening: ITALIAN, pgn: "1. e4 e5 2. Nf3 Nc6 3. Bc4 1-0" }),
  ];
  expect(openingResults(games, "faces")).toMatchObject([
    { usualLine: "e4 e6 d4 d5" },
  ]);
});

it("leaves out games without a known opening", () => {
  expect(openingResults([playerGame({ opening: null })], "plays")).toEqual([]);
});

it("finds the games with an opening and side", () => {
  const wanted = playerGame({ opening: FRENCH });
  const games = [
    wanted,
    playerGame({ opening: FRENCH, side: "black" }),
    playerGame({ opening: ITALIAN }),
  ];
  expect(gamesWithOpening(games, { side: "white", name: FRENCH })).toEqual([
    wanted,
  ]);
});

it("reads the choice it wrote in the address", () => {
  const choice = { side: "black", name: FRENCH } as const;
  expect(parseOpeningText(openingText(choice))).toEqual(choice);
});

it.each([null, "", FRENCH, "white", "white:", `green:${FRENCH}`])(
  "reads no choice from %j",
  (text) => {
    expect(parseOpeningText(text)).toBeNull();
  },
);
