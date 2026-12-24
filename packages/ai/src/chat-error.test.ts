import { describe, expect, it } from "vitest";
import { parseChatErrorCode } from "./chat-error";

describe("parseChatErrorCode", () => {
  it("reads a code sent by the server", () => {
    expect(parseChatErrorCode("rate-limited")).toBe("rate-limited");
  });

  it("treats any other text as a general failure", () => {
    expect(parseChatErrorCode("Failed to fetch")).toBe("failed");
  });
});
