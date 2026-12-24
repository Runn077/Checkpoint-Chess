import { APICallError, RetryError } from "ai";
import { describe, expect, it } from "vitest";
import { classifyError } from "./classify-error";

function apiError(statusCode: number, responseBody = "") {
  return new APICallError({
    message: "Request failed",
    url: "https://example.com",
    requestBodyValues: {},
    statusCode,
    responseBody,
  });
}

describe("classifyError", () => {
  it.each([
    ["too many requests", apiError(429), "rate-limited"],
    [
      "Google's daily limit",
      apiError(429, '{"quotaId":"GenerateRequestsPerDayPerProjectPerModel"}'),
      "daily-limit",
    ],
    ["an overloaded service", apiError(503), "busy"],
    ["an unauthorized request", apiError(401), "invalid-key"],
    ["a forbidden request", apiError(403), "invalid-key"],
    [
      "Google's bad key response",
      apiError(400, '{"reason":"API_KEY_INVALID"}'),
      "invalid-key",
    ],
    ["any other bad request", apiError(400), "failed"],
    ["a server error", apiError(500), "failed"],
    ["an error from elsewhere", new Error("Connection lost"), "failed"],
  ])("recognizes %s", (_name, error, code) => {
    expect(classifyError(error)).toBe(code);
  });

  it("looks at the last failure after retries", () => {
    const error = new RetryError({
      message: "Gave up",
      reason: "maxRetriesExceeded",
      errors: [apiError(503), apiError(429)],
    });
    expect(classifyError(error)).toBe("rate-limited");
  });
});
