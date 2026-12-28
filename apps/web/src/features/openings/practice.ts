import type { PracticeState } from "@checkpoint-chess/ai";
import { followBook, type OpeningBook } from "@checkpoint-chess/chess-core";
import { useGameStore } from "@/features/board";
import { usePracticeStore } from "./store";

/** Starts an opening from its first move. The AI plays the other side. */
export function startPractice(book: OpeningBook, userSide: "white" | "black") {
  const { resetBoard, setAiSide } = useGameStore.getState();
  resetBoard();
  setAiSide(userSide === "white" ? "black" : "white");
  usePracticeStore.setState({ book, metMistakes: new Map() });
}

/** Leaves the opening. The game carries on from where it is. */
export function stopPractice() {
  usePracticeStore.setState({ book: null });
}

/** The practice in the form the AI receives it, or undefined if there is none. */
export function getPracticeState(): PracticeState | undefined {
  const { book, opponentPlay } = usePracticeStore.getState();
  if (!book) return undefined;
  const { moves } = useGameStore.getState();
  return {
    opening: book.name,
    opponentPlay,
    progress: followBook(book, moves),
  };
}

/** Takes moves back until the game is in the opening again. */
export function tryAgain() {
  while (getPracticeState()?.progress.status === "left") {
    if (!useGameStore.getState().undoMove().ok) return;
  }
}
