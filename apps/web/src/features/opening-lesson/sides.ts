export type Side = "white" | "black";

export const SIDE_NAMES: Record<Side, string> = {
  white: "White",
  black: "Black",
};

/** Whether it is a side's turn after some moves. White moves first. */
export function isTurnOf(side: Side, moveCount: number): boolean {
  return (moveCount % 2 === 0) === (side === "white");
}
