import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { expect, it } from "vitest";
import { playerGame } from "./player-game-fixture";
import {
  countOutcomes,
  MIN_GAMES_FOR_RATE,
  ratingTrend,
  winRate,
} from "./player-stats";

function gamesWithOutcomes(...outcomes: PlayerGame["outcome"][]) {
  return outcomes.map((outcome) => playerGame({ outcome }));
}

function gamesWithRatings(...ratings: number[]) {
  return ratings.map((rating) => playerGame({ rating }));
}

it("counts how the games ended", () => {
  const games = gamesWithOutcomes("won", "lost", "won", "drawn");
  expect(countOutcomes(games)).toEqual({ won: 2, drawn: 1, lost: 1 });
});

it("counts a draw as a game that wasn't won", () => {
  const games = gamesWithOutcomes(
    ...Array<"won">(MIN_GAMES_FOR_RATE / 2).fill("won"),
    ...Array<"drawn">(MIN_GAMES_FOR_RATE / 2).fill("drawn"),
  );
  expect(winRate(games)).toBe(0.5);
});

it("gives no win rate for too few games", () => {
  const games = Array.from({ length: MIN_GAMES_FOR_RATE - 1 }, () =>
    playerGame(),
  );
  expect(winRate(games)).toBeNull();
});

it("compares with the last rating before the range", () => {
  const games = gamesWithRatings(1530, 1520, 1510, 1400);
  expect(ratingTrend(games, games.slice(0, 2))).toEqual({
    current: 1530,
    change: 20,
    hasEarlierGame: true,
  });
});

it("compares with the first game when nothing before the range is loaded", () => {
  const games = gamesWithRatings(1490, 1520, 1510);
  expect(ratingTrend(games, games)).toEqual({
    current: 1490,
    change: -20,
    hasEarlierGame: false,
  });
});

it("leaves unrated games out of the rating", () => {
  const games = [
    playerGame({ isRated: false, rating: 900 }),
    playerGame({ rating: 1510 }),
    playerGame({ isRated: false, rating: 900 }),
    playerGame({ rating: 1500 }),
  ];
  expect(ratingTrend(games, games.slice(0, 3))).toEqual({
    current: 1510,
    change: 10,
    hasEarlierGame: true,
  });
});

it("shows no change without a rated game in the range", () => {
  const games = gamesWithRatings(1510, 1500);
  expect(ratingTrend(games, [])).toEqual({
    current: 1510,
    change: null,
    hasEarlierGame: true,
  });
});

it("shows no change for a single rated game", () => {
  const games = gamesWithRatings(1510);
  expect(ratingTrend(games, games)).toEqual({
    current: 1510,
    change: null,
    hasEarlierGame: false,
  });
});

it("has no rating without rated games", () => {
  const games = [playerGame({ isRated: false })];
  expect(ratingTrend(games, games)).toBeNull();
});
