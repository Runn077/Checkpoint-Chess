import { describe, expect, it } from "vitest";
import { createUserMessage } from "./create-user-message";

describe("createUserMessage", () => {
  it.each([
    ["played", { takenBack: [], played: ["Nf3"] }],
    ["taken back", { takenBack: ["Nf3"], played: [] }],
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
