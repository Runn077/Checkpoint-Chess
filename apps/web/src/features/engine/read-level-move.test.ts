import { describe, expect, it } from "vitest";
import { LEVEL_SETTINGS, LEVELS } from "./levels";
import { createLevelMoveReader } from "./read-level-move";

const pickFirst = () => 0;
const pickLast = () => 0.999_999;

function scoreLine(depth: number, move: string, score: number) {
  return `info depth ${depth} seldepth 9 multipv 1 score cp ${score} nodes 1 pv ${move} e7e5`;
}

describe("createLevelMoveReader", () => {
  it.each(LEVELS)("ignores what %s can't see", (level) => {
    const { searchDepth } = LEVEL_SETTINGS[level];
    const read = createLevelMoveReader(level, pickLast);
    // Equal at its own depth. Deeper, the second move turns out to lose.
    expect(read(scoreLine(searchDepth, "e2e4", 20))).toBeNull();
    expect(read(scoreLine(searchDepth, "g2g4", 20))).toBeNull();
    expect(read(scoreLine(searchDepth + 1, "g2g4", -90_000))).toBeNull();
    expect(read("bestmove e2e4")).toBe("g2g4");
  });

  it("uses the newest score of each move", () => {
    const read = createLevelMoveReader("casual", pickFirst);
    read(scoreLine(1, "g2g4", 20));
    read(scoreLine(1, "e2e4", 20));
    read(scoreLine(2, "g2g4", -90_000));
    expect(read("bestmove e2e4")).toBe("e2e4");
  });

  it("plays Stockfish's move when there are no scores", () => {
    expect(createLevelMoveReader("easy")("bestmove e2e4")).toBe("e2e4");
  });
});
