import type { ChatMessage } from "@checkpoint-chess/ai";
import { describe, expect, it } from "vitest";
import { endsWithText, visibleParts } from "./message-parts";

type Part = ChatMessage["parts"][number];

function playedMove(san: string, finalMessage?: string): Part {
  return {
    type: "tool-playMove",
    toolCallId: san,
    state: "output-available",
    input: { move: san, finalMessage },
    output: { ok: true, value: `Played ${san}` },
  };
}

function reply(...parts: Part[]): ChatMessage {
  return { id: "1", role: "assistant", parts };
}

describe("visibleParts", () => {
  it("shows the AI's last words after its last action", () => {
    const message = reply(playedMove("e4", "Hm."), playedMove("e5", "Go!"));
    expect(visibleParts(message)).toEqual([
      { kind: "action", text: "Played e4" },
      { kind: "action", text: "Played e5" },
      { kind: "text", text: "Go!" },
    ]);
    expect(endsWithText(message)).toBe(true);
  });

  it("hides a failed action and its last words", () => {
    const message = reply({
      type: "tool-playMove",
      toolCallId: "1",
      state: "output-available",
      input: { move: "Ke2", finalMessage: "Done!" },
      output: { ok: false, error: "Ke2 is not legal in this position." },
    });
    expect(visibleParts(message)).toEqual([]);
    expect(endsWithText(message)).toBe(false);
  });
});
