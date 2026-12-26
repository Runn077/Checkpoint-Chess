import { RATING_GROUPS } from "@checkpoint-chess/lichess/move-stats";

const NO_LIMIT = "Any";

/** Where the range can start, such as 2000. */
export const LOWEST_OPTIONS = RATING_GROUPS.map((group, index) => ({
  value: group,
  label: index === 0 ? NO_LIMIT : String(group),
}));

/** Where it can end: the last rating of a group, such as 2199. */
export const HIGHEST_OPTIONS = RATING_GROUPS.map((group, index) => {
  const nextGroup = RATING_GROUPS[index + 1];
  return {
    value: group,
    label: nextGroup === undefined ? NO_LIMIT : String(nextGroup - 1),
  };
});
