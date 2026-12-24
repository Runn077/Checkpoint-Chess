import { describe, expect, it } from "vitest";
import { createUserMessage } from "./create-user-message";

describe("createUserMessage", () => {
  it("includes the moves played on the board", () => {
    expect(createUserMessage("Make a move", ["Nf3"]).parts).toEqual([
      { type: "data-boardMoves", data: { moves: ["Nf3"] } },
      { type: "text", text: "Make a move" },
    ]);
  });

  it("has only the words when the board didn't change", () => {
    expect(createUserMessage("Hello", []).parts).toEqual([
      { type: "text", text: "Hello" },
    ]);
  });
});
