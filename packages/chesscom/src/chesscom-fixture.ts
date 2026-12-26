import { STARTING_FEN } from "@checkpoint-chess/chess-core";

/** The day the tests run on. The last 90 days start on September 27. */
export const NOW = new Date("2026-12-26T12:00:00Z");

export const PLAYER_URL = "https://api.chess.com/pub/player/anna";

/** Seconds since 1970, as chess.com writes the end of a game. */
export function seconds(day: string) {
  return Date.parse(`${day}T12:00:00Z`) / 1000;
}

/** A game of Anna's as chess.com sends it. */
export function archivedGame(endTime: number, changes: object = {}) {
  return {
    url: `https://www.chess.com/game/live/${endTime}`,
    rules: "chess",
    time_control: "600",
    time_class: "rapid",
    rated: true,
    end_time: endTime,
    pgn: "1. e4 e5 1-0",
    initial_setup: STARTING_FEN,
    eco: "https://www.chess.com/openings/Kings-Pawn-Opening",
    white: { username: "Anna", rating: 1510, result: "win" },
    black: { username: "Ben", rating: 1490, result: "resigned" },
    ...changes,
  };
}
