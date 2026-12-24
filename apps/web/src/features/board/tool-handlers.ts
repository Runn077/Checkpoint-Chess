import type { ToolHandlers } from "@chess-chat/ai";
import { useGameStore } from "./store";

/** What the AI can do to the board. Each one uses the same action as the person. */
export const boardToolHandlers = {
  playMove: ({ move }) => {
    const result = useGameStore.getState().playMove(move);
    return result.ok
      ? { ok: true, value: `Played ${result.value.label}` }
      : result;
  },
  undoMove: () => {
    const result = useGameStore.getState().undoMove();
    return result.ok
      ? { ok: true, value: `Took back ${result.value.label}` }
      : result;
  },
  resetBoard: () => {
    useGameStore.getState().resetBoard();
    return { ok: true, value: "Reset the board" };
  },
} satisfies Partial<ToolHandlers>;
