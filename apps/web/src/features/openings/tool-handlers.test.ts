import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGameStore } from "@/features/board";
import { getPracticeState, stopPractice, tryAgain } from "./practice";
import { openingToolHandlers } from "./tool-handlers";

const TSV = `eco\tname\tpgn
C50\tItalian Game\t1. e4 e5 2. Nf3 Nc6 3. Bc4`;

function respondWith(response: () => Response) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => response()),
  );
}

function startPractice(opening: string) {
  return openingToolHandlers.startOpeningPractice(
    { opening, userSide: "white" },
    { abortSignal: new AbortController().signal },
  );
}

function playMoves(...moves: string[]) {
  for (const move of moves) useGameStore.getState().playMove(move);
}

beforeEach(() => {
  stopPractice();
  useGameStore.getState().resetBoard();
  useGameStore.getState().setAiSide("none");
  respondWith(() => new Response(TSV));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("opening practice", () => {
  // First, because a list that has loaded once is remembered.
  it("tells the person when the list can't be loaded, and can try again", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    respondWith(() => new Response(null, { status: 404 }));
    expect(await startPractice("Italian Game")).toMatchObject({
      failure: expect.any(String),
    });

    respondWith(() => new Response(TSV));
    expect(await startPractice("Italian Game")).toMatchObject({ ok: true });
  });

  it("starts from the first move with the AI on the other side", async () => {
    playMoves("d4");
    expect(await startPractice("italian")).toEqual({
      ok: true,
      value: "Started practicing: Italian Game",
    });
    expect(useGameStore.getState()).toMatchObject({
      moves: [],
      aiSide: "black",
    });
    expect(getPracticeState()?.progress.status).toBe("following");
  });

  it("changes how the opponent plays only when asked to", async () => {
    await openingToolHandlers.startOpeningPractice(
      {
        opening: "Italian Game",
        userSide: "white",
        opponentPlay: "commonMistakes",
      },
      { abortSignal: new AbortController().signal },
    );
    expect(getPracticeState()?.opponentPlay).toBe("commonMistakes");
    await startPractice("Italian Game");
    expect(getPracticeState()?.opponentPlay).toBe("commonMistakes");
  });

  it("keeps the game when the opening is unknown", async () => {
    playMoves("d4");
    expect(await startPractice("Bongcloud")).toMatchObject({
      error: expect.any(String),
    });
    expect(useGameStore.getState().moves).toHaveLength(1);
    expect(getPracticeState()).toBeUndefined();
  });

  it("takes back everything since the game left the opening", async () => {
    await startPractice("Italian Game");
    playMoves("e4", "e5", "d4", "exd4", "c3");
    expect(getPracticeState()?.progress.status).toBe("left");
    tryAgain();
    expect(useGameStore.getState().moves.map(({ san }) => san)).toEqual([
      "e4",
      "e5",
    ]);
  });

  it("keeps the game when practice stops", async () => {
    await startPractice("Italian Game");
    playMoves("e4");
    expect(openingToolHandlers.stopOpeningPractice()).toMatchObject({
      ok: true,
    });
    expect(getPracticeState()).toBeUndefined();
    expect(useGameStore.getState().moves).toHaveLength(1);
    expect(openingToolHandlers.stopOpeningPractice()).toMatchObject({
      ok: false,
    });
  });
});
