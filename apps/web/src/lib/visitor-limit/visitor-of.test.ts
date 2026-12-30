import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UNKNOWN_VISITOR, visitorOf } from "./visitor-of";

const VISITOR = "203.0.113.7";
const CLOUDFLARE = "198.51.100.1";
const MADE_UP = "192.0.2.99";

function visitor(proxyCount: string | undefined, forwardedFor?: string) {
  vi.stubEnv("TRUSTED_PROXY_COUNT", proxyCount);
  const headers = new Headers();
  if (forwardedFor) headers.set("X-Forwarded-For", forwardedFor);
  return visitorOf(new Request("http://localhost", { headers }));
}

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("visitorOf", () => {
  it.each([undefined, "", "0", "-1", "1.5", "yes"])(
    "trusts no address when the setting is %j",
    (setting) => {
      expect(visitor(setting, VISITOR)).toBe(UNKNOWN_VISITOR);
    },
  );

  it("takes the address that our own proxy added, not a made-up one", () => {
    expect(visitor("1", VISITOR)).toBe(VISITOR);
    expect(visitor("1", `${MADE_UP}, ${VISITOR}`)).toBe(VISITOR);
  });

  it("looks past the second proxy", () => {
    const forwardedFor = `${MADE_UP}, ${VISITOR}, ${CLOUDFLARE}`;
    expect(visitor("2", forwardedFor)).toBe(VISITOR);
  });

  it("doesn't guess when a proxy is missing or the address is no address", () => {
    expect(visitor("2", VISITOR)).toBe(UNKNOWN_VISITOR);
    expect(visitor("1")).toBe(UNKNOWN_VISITOR);
    expect(visitor("1", "someone")).toBe(UNKNOWN_VISITOR);
  });

  it("counts all IPv6 addresses of one home as one visitor", () => {
    const home = visitor("1", "2001:db8:1:2:aaaa::1");
    expect(visitor("1", "2001:DB8:1:2:bbbb:0:0:9")).toBe(home);
    expect(visitor("1", "2001:db8:1:3:aaaa::1")).not.toBe(home);
    expect(visitor("1", "2001:db8::1")).toBe(visitor("1", "2001:db8::2"));
  });

  it("knows an IPv4 address that is written as IPv6", () => {
    expect(visitor("1", `::ffff:${VISITOR}`)).toBe(VISITOR);
  });
});
