import { create } from "zustand";
import type { GameMove } from "@/features/board";
import type { Side } from "./find-mistakes";

export type Retry = {
  /** The whole game. The retry ends when the board has another one. */
  game: GameMove[];
  /** Whose mistakes these are. */
  side: Side;
  /** Where the mistakes are in the game, first one first. Never empty. */
  mistakes: number[];
  /** Which of them is being retried, counting from 0. */
  current: number;
  /** Whether the game was played here, so it can go on afterwards. */
  isPlayedHere: boolean;
};

type RetryStore = { retry: Retry | null };

/** The mistakes being retried, or null. The game is in the board store. */
export const useRetryStore = create<RetryStore>(() => ({ retry: null }));
