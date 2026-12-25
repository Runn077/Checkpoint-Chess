import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "@/features/board";
import { playLine } from "./play-line";

const { goToMove, resetBoard, setAiSide } = useGameStore.getState();

function sansOf(list: "moves" | "undoneMoves") {
  return useGameStore.getState()[list].map(({ san }) => san);
}

beforeEach(() => {
  resetBoard();
  setAiSide("none");
});

describe("playLine", () => {
  it("plays every move of the line", () => {
    playLine(["e4", "e5", "Nf3"]);
    expect(sansOf("moves")).toEqual(["e4", "e5", "Nf3"]);
  });

  it("keeps the later moves when the line follows the game", () => {
    playLine(["e4", "e5", "Nf3", "Nc6"]);
    goToMove(0);
    playLine(["e4", "e5"]);
    expect(sansOf("moves")).toEqual(["e4", "e5"]);
    expect(sansOf("undoneMoves")).toEqual(["Nf3", "Nc6"]);
  });

  it("replaces the later moves when the line leaves the game", () => {
    playLine(["e4", "e5", "Nf3"]);
    goToMove(0);
    playLine(["e4", "c5"]);
    expect(sansOf("moves")).toEqual(["e4", "c5"]);
    expect(sansOf("undoneMoves")).toEqual([]);
  });

  it("lets the AI answer after a new line from an earlier move", () => {
    setAiSide("black");
    playLine(["e4", "e5", "Nf3"]);
    goToMove(1);
    expect(useGameStore.getState().isAiPaused).toBe(true);
    playLine(["c5", "Nf3"]);
    expect(useGameStore.getState().isAiPaused).toBe(false);
  });
});
