import { expect, it } from "vitest";
import { MAX_TREE_SHARE, MIN_TREE_SHARE, useOpeningTreeStore } from "./store";

it.each([
  ["takes a share within the limits", 0.6, 0.6],
  ["keeps the tree from disappearing", 0, MIN_TREE_SHARE],
  ["keeps the moves from disappearing", 1, MAX_TREE_SHARE],
])("%s", (_name, share, expected) => {
  useOpeningTreeStore.getState().resize(share);
  expect(useOpeningTreeStore.getState().share).toBe(expected);
});
