import { describe, expect, it } from "vitest";
import { createUserMessage } from "./create-user-message";

const KNIGHT_MOVE = { san: "Nf3", isAiMove: false };

describe("createUserMessage", () => {
  it.each([
    ["played", { takenBack: [], played: [KNIGHT_MOVE] }],
    ["taken back", { takenBack: [KNIGHT_MOVE], played: [] }],
  ])("includes moves %s on the board", (_name, changes) => {
    expect(createUserMessage("Make a move", changes).parts).toEqual([
      { type: "data-boardChanges", data: changes },
      { type: "text", text: "Make a move" },
    ]);
  });

  it("has only the words when the board didn't change", () => {
    const changes = { takenBack: [], played: [] };
    expect(createUserMessage("Hello", changes).parts).toEqual([
      { type: "text", text: "Hello" },
    ]);
  });
});
