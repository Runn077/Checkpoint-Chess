import { expect, it } from "vitest";
import { parseSideFilter } from "./side-filter";

it.each([
  ["white", "white"],
  ["black", "black"],
  ["green", "both"],
  [null, "both"],
])("reads %j as %s", (text, filter) => {
  expect(parseSideFilter(text)).toBe(filter);
});
