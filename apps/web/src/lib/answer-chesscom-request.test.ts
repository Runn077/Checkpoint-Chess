import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { answerChesscomRequest } from "./answer-chesscom-request";
import { CHESSCOM_LIMIT } from "./visitor-limit/limits";

const LIFETIME_SECONDS = 60;

const HTTP_OK = 200;
const HTTP_TOO_MANY_REQUESTS = 429;
const HTTP_SERVICE_UNAVAILABLE = 503;

function requestFrom(address: string) {
  return new Request("http://localhost/api/player-months", {
    headers: { "X-Forwarded-For": address },
  });
}

beforeEach(() => {
  vi.stubEnv("TRUSTED_PROXY_COUNT", "1");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

it("stops looking things up for a visitor at the limit", async () => {
  const lookUp = vi.fn(async () => ({ ok: true, value: [] }) as const);
  const ask = (address: string) =>
    answerChesscomRequest(requestFrom(address), lookUp, LIFETIME_SECONDS);

  for (let count = 0; count < CHESSCOM_LIMIT.maxRequests; count += 1) {
    expect((await ask("203.0.113.1")).status).toBe(HTTP_OK);
  }
  const refused = await ask("203.0.113.1");
  expect(refused.status).toBe(HTTP_TOO_MANY_REQUESTS);
  expect(refused.headers.get("Retry-After")).toBe("60");
  expect(await refused.json()).toBe("too-many-requests");
  expect(lookUp).toHaveBeenCalledTimes(CHESSCOM_LIMIT.maxRequests);
  expect((await ask("203.0.113.2")).status).toBe(HTTP_OK);
});

it("doesn't blame the visitor when too many others are waiting", async () => {
  const response = await answerChesscomRequest(
    requestFrom("203.0.113.3"),
    async () => ({ ok: false, problem: "busy" }),
    LIFETIME_SECONDS,
  );
  expect(response.status).toBe(HTTP_SERVICE_UNAVAILABLE);
  expect(response.headers.has("Retry-After")).toBe(true);
});

it("lets only the visitor's browser keep an answer", async () => {
  const response = await answerChesscomRequest(
    requestFrom("203.0.113.4"),
    async () => ({ ok: true, value: [] }),
    LIFETIME_SECONDS,
  );
  expect(response.headers.get("Cache-Control")).toBe("private, max-age=60");
});

it("never lets a browser keep a problem", async () => {
  const response = await answerChesscomRequest(
    requestFrom("203.0.113.5"),
    async () => ({ ok: false, problem: "not-found" }),
    LIFETIME_SECONDS,
  );
  expect(response.headers.get("Cache-Control")).toBe("no-store");
});
