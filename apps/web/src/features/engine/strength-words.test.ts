import { expect, it } from "vitest";
import { strengthWords } from "./strength-words";

it("describes a level, a rating and full strength", () => {
  expect(strengthWords("easy", 1500)).toMatch(/^Easy, about \d+ Elo$/);
  expect(strengthWords(null, 1500)).toBe("About 1500 Elo");
  expect(strengthWords(null, null)).toBe("Full strength");
});
