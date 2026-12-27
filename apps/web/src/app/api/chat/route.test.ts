import { replyToChat } from "@checkpoint-chess/ai";
import { expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("@checkpoint-chess/ai", () => ({
  parseChatRequest: vi.fn(),
  replyToChat: vi.fn(),
}));
vi.mock("@checkpoint-chess/ai/llm-switch", () => ({ IS_LLM_ENABLED: false }));

it("never asks the LLM when it is turned off", async () => {
  const request = new Request("http://localhost/api/chat", {
    method: "POST",
    body: "{}",
  });

  const response = await POST(request);

  expect(response.status).toBe(503);
  expect(replyToChat).not.toHaveBeenCalled();
});
