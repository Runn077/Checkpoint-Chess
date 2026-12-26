import type { ChatData, MoveRecord } from "@checkpoint-chess/ai";

/**
 * What happened on the board between two lists of moves. Undoing a move and
 * then redoing it counts as no change.
 */
export function boardChanges(
  before: MoveRecord[],
  after: MoveRecord[],
): ChatData["boardChanges"] {
  const firstDifference = before.findIndex(
    ({ san }, index) => san !== after[index]?.san,
  );
  const sharedCount = firstDifference === -1 ? before.length : firstDifference;
  return {
    takenBack: before.slice(sharedCount),
    played: after.slice(sharedCount),
  };
}
