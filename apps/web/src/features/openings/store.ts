import type { OpponentPlay } from "@checkpoint-chess/ai";
import type { OpeningBook } from "@checkpoint-chess/chess-core";
import { create } from "zustand";

/** Positions after a common mistake, with the part of players that make it. */
export type MetMistakes = ReadonlyMap<string, number>;

export type PracticeStore = {
  /** The opening being practiced, or null. The game is in the board store. */
  book: OpeningBook | null;
  /** How the AI's side plays. The choice lasts through other openings. */
  opponentPlay: OpponentPlay;
  /**
   * The common mistakes the opponent has made in this practice, by positionKey.
   * New ones come first, so starting over shows another one.
   */
  metMistakes: MetMistakes;
  setOpponentPlay: (opponentPlay: OpponentPlay) => void;
  addMetMistake: (key: string, share: number) => void;
};

export const usePracticeStore = create<PracticeStore>((set) => ({
  book: null,
  opponentPlay: "mainLine",
  metMistakes: new Map(),
  setOpponentPlay: (opponentPlay) => set({ opponentPlay }),
  addMetMistake: (key, share) =>
    set(({ metMistakes }) => ({
      metMistakes: new Map(metMistakes).set(key, share),
    })),
}));
