import type { ListedGroup } from "./with-rest";

export type SortOrder = {
  by: "top" | "name";
  /** From the least played, or from A. */
  isAscending: boolean;
};

/** How each sorting starts: with the most played, or with A. */
export const FIRST_ORDERS: Record<SortOrder["by"], SortOrder> = {
  top: { by: "top", isAscending: false },
  name: { by: "name", isAscending: true },
};

/** Sorts openings that come with the most played first. */
export function sortOpenings(
  openings: ListedGroup[],
  { by, isAscending }: SortOrder,
): ListedGroup[] {
  if (by === "top") return isAscending ? openings.toReversed() : openings;
  const byName = openings.toSorted((a, b) => a.name.localeCompare(b.name));
  return isAscending ? byName : byName.reverse();
}

export function reverseOrder({ by, isAscending }: SortOrder): SortOrder {
  return { by, isAscending: !isAscending };
}

/** Such as "most played first". */
export function orderWords({ by, isAscending }: SortOrder): string {
  if (by === "name") return isAscending ? "A to Z" : "Z to A";
  return isAscending ? "least played first" : "most played first";
}
