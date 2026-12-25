import type { PracticeState } from "@chess-chat/ai";
import { followBook } from "@chess-chat/chess-core";
import { useMemo } from "react";
import { useGameStore } from "@/features/board";
import { usePracticeStore } from "../store";

/** The opening being practiced and how the game compares to it, or null. */
export function usePractice(): PracticeState | null {
  const book = usePracticeStore((state) => state.book);
  const moves = useGameStore((state) => state.moves);
  return useMemo(
    () => book && { opening: book.name, progress: followBook(book, moves) },
    [book, moves],
  );
}
