import {
  type Evaluation,
  playMoves,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import {
  checkMove,
  countPunishingMoves,
  moveToPunish,
  opponentMove,
  type Punishment,
  settleMove,
  startPunishment,
} from "./punishment";

/** White is to punish 1... f6, and knights and pawns are free to move. */
const [FIRST, MISTAKE] = playMoves(STARTING_FEN, ["e4", "f6"]);
if (!FIRST || !MISTAKE) throw new Error("The moves are not legal.");

const START = startPunishment({
  movesBefore: [FIRST],
  move: MISTAKE,
  rating: "mistake",
  share: 0.1,
  chanceBefore: 0.5,
});
const AFTER_MISTAKE = { ...START, played: [FIRST, MISTAKE] };

function score(centipawns: number): Evaluation {
  return { kind: "score", centipawns };
}

function analysis(bestMove: string, evaluation = score(100)) {
  return { evaluation, bestMove };
}

/** White plays d4, which gets this verdict. */
function playD4(punishment: Punishment, after: Evaluation, isSound = true) {
  const move = { from: "d2", to: "d4" };
  const checked = checkMove(punishment, analysis("d2d4"), move);
  return settleMove(checked, { isSound, after }, "white");
}

describe("opponentMove", () => {
  it("makes the mistake and then waits for the person", () => {
    expect(opponentMove(START, null, "white")).toBe(MISTAKE);
    expect(opponentMove(AFTER_MISTAKE, analysis("d2d4"), "white")).toBeNull();
  });

  it("defends with Stockfish's best move", () => {
    const next = playD4(AFTER_MISTAKE, score(100));
    expect(opponentMove(next, null, "white")).toBeNull();
    expect(opponentMove(next, analysis("e7e6"), "white")?.san).toBe("e6");
  });
});

describe("moveToPunish", () => {
  it("is Stockfish's best move on the person's turn", () => {
    const best = analysis("d2d4");
    expect(moveToPunish(AFTER_MISTAKE, best, "white")?.san).toBe("d4");
    expect(moveToPunish(START, best, "white")).toBeNull();
  });
});

describe("settleMove", () => {
  it("keeps a good move", () => {
    const next = playD4(AFTER_MISTAKE, score(60));
    expect(next.played).toHaveLength(3);
    expect(next.triedLabel).toBeNull();
  });

  it("takes back a weaker move and names it", () => {
    const next = playD4(AFTER_MISTAKE, score(0), false);
    expect(next.played).toBe(AFTER_MISTAKE.played);
    expect(next.checking).toBeNull();
    expect(next.triedLabel).toBe("2. d4");
    const found = playD4(next, score(100));
    expect(countPunishingMoves(found, "white")).toEqual({
      moveCount: 1,
      foundCount: 0,
    });
  });

  it("ends after three good moves", () => {
    const line = ["e4", "f6", "Nf3", "e6", "Nc3", "a6"];
    const played = playMoves(STARTING_FEN, line);
    const end = playD4({ ...START, played }, score(0));
    expect(end.finalChance).toBe(0.5);
    expect(countPunishingMoves(end, "white").moveCount).toBe(3);
  });

  it("goes on while there is a forced checkmate", () => {
    const line = ["e4", "f6", "Nf3", "e6", "Nc3", "a6"];
    const played = playMoves(STARTING_FEN, line);
    const mate = { kind: "mate", winner: "white", moves: 2 } as const;
    const punishment = { ...START, played };
    expect(playD4(punishment, mate).finalChance).toBeNull();
    expect(playD4(punishment, { ...mate, moves: 9 }).finalChance).toBe(1);
  });
});

describe("checkMove", () => {
  it("doesn't count an illegal move as a try", () => {
    const move = { from: "d2", to: "d5" };
    expect(checkMove(AFTER_MISTAKE, analysis("d2d4"), move)).toBe(
      AFTER_MISTAKE,
    );
  });
});
