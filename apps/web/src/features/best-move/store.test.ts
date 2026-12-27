import { applyMove, parsePgn } from "@checkpoint-chess/chess-core";
import { beforeEach, expect, it } from "vitest";
import { useGameStore } from "@/features/board";
import { showOrPlayMove, useBestMoveStore } from "./store";

const game = () => useGameStore.getState();

function select(san: string, isShown: boolean) {
  const move = applyMove(game().fen, san);
  if (!move.ok) throw new Error(move.error);
  showOrPlayMove(move.value, isShown);
}

beforeEach(() => {
  useGameStore.setState(useGameStore.getInitialState());
  useBestMoveStore.setState({ asked: null });
});

it("only points out a move at first", () => {
  select("e4", false);
  expect(game().moves).toEqual([]);
  expect(useBestMoveStore.getState().asked?.san).toBe("e4");
});

it("plays a pointed out move as the person's, so the AI answers", () => {
  game().setAiSide("black");
  select("e4", true);
  expect(game().moves).toMatchObject([{ san: "e4", isAiMove: false }]);
  expect(game().isAiPaused).toBe(false);
});

it("starts a branch in an opened game", () => {
  const pgn = parsePgn("1. e4 e5");
  if (!pgn.ok) throw new Error(pgn.error);
  game().openGame(pgn.value);
  select("d4", true);
  expect(game().branch).toMatchObject([{ san: "d4" }]);
  expect(game().openedGame).toHaveLength(2);
});
