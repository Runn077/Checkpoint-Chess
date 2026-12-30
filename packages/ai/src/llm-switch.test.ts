import { afterEach, beforeEach, expect, it, vi } from "vitest";

// The switch is read once, when the file loads, so each test loads it again.
beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());

async function readSwitch(setting: string | undefined) {
  vi.stubEnv("LLM_ENABLED", setting);
  return (await import("./llm-switch")).IS_LLM_ENABLED;
}

it("turns the LLM on when the setting is true", async () => {
  expect(await readSwitch("true")).toBe(true);
});

it.each([undefined, "", "false", "1", "yes"])(
  "keeps the LLM off when the setting is %j",
  async (setting) => {
    expect(await readSwitch(setting)).toBe(false);
  },
);
