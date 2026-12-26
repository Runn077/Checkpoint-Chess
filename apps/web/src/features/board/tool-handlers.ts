import type { ToolHandlers } from "@checkpoint-chess/ai";
import { AI_SIDE_LABELS } from "./ai-side-labels";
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
    if (!result.ok) return result;
    const labels = result.value.map(({ label }) => label);
    return { ok: true, value: `Took back ${labels.join(" and ")}` };
  },
  setAiSide: ({ side }) => {
    useGameStore.getState().setAiSide(side);
    return { ok: true, value: `Set "AI plays" to ${AI_SIDE_LABELS[side]}` };
  },
  resetBoard: () => {
    useGameStore.getState().resetBoard();
    return { ok: true, value: "Reset the board" };
  },
} satisfies Partial<ToolHandlers>;
