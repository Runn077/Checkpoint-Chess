import type { PracticeState } from "@checkpoint-chess/ai";
import { followBook } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { useGameStore } from "@/features/board";
import { usePracticeStore } from "../store";

/** The opening being practiced and how the game compares to it, or null. */
export function usePractice(): PracticeState | null {
  const book = usePracticeStore((state) => state.book);
  const opponentPlay = usePracticeStore((state) => state.opponentPlay);
  const moves = useGameStore((state) => state.moves);
  return useMemo(
    () =>
      book && {
        opening: book.name,
        opponentPlay,
        progress: followBook(book, moves),
      },
    [book, opponentPlay, moves],
  );
}
