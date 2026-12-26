import type { PlayedMove } from "./apply-move";

/** Who played each side. Null when the name isn't known. */
export type PlayerNames = { white: string | null; black: string | null };

export const UNKNOWN_PLAYERS: PlayerNames = { white: null, black: null };

/** A game that was played elsewhere, from the starting position. */
export type FinishedGame = { moves: PlayedMove[]; players: PlayerNames };
