import type { ChatData } from "@chess-chat/ai";

/**
 * What happened on the board between two lists of moves. Undoing a move and
 * then redoing it counts as no change.
 */
export function boardChanges(
  before: string[],
  after: string[],
): ChatData["boardChanges"] {
  const firstDifference = before.findIndex(
    (move, index) => move !== after[index],
  );
  const sharedCount = firstDifference === -1 ? before.length : firstDifference;
  return {
    takenBack: before.slice(sharedCount),
    played: after.slice(sharedCount),
  };
}
