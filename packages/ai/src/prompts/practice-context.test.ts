import { expect, it } from "vitest";
import { practiceContext } from "./practice-context";

const KNOWN_MOVES = [{ san: "Bc4", label: "3. Bc4" }];

it.each([
  [
    { status: "following", knownMoves: KNOWN_MOVES } as const,
    "Known moves now: 3. Bc4",
  ],
  [
    { status: "left", playedLabel: "3. d4", knownMoves: KNOWN_MOVES } as const,
    "The game left the known moves with 3. d4. Known moves there instead: 3. Bc4",
  ],
  [{ status: "finished" } as const, "The known moves have run out."],
])("tells the AI how the practice is going: $status", (progress, line) => {
  expect(
    practiceContext({
      opening: "Italian Game",
      opponentPlay: "mainLine",
      progress,
    }),
  ).toBe(
    `Opening practice: Italian Game\nYour side plays: the main line\n${line}`,
  );
});
