export type Side = "white" | "black";

/** Whether it is a side's turn after some moves. White moves first. */
export function isTurnOf(side: Side, moveCount: number): boolean {
  return (moveCount % 2 === 0) === (side === "white");
}
