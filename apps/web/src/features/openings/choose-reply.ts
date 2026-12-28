import { type KnownMove, positionKey } from "@checkpoint-chess/chess-core";
import { findPopularReplies } from "@/features/common-mistakes";
import { pickReply } from "./pick-reply";
import { usePracticeStore } from "./store";

/**
 * The opponent's move when it makes common mistakes. Without data it is the main
 * line's next move, and null once Stockfish has to choose.
 */
export async function chooseReply(
  fen: string,
  knownMoves: KnownMove[],
  abortSignal: AbortSignal,
): Promise<string | null> {
  const replies = await findPopularReplies(fen, abortSignal);
  const { metMistakes, addMetMistake } = usePracticeStore.getState();
  const reply =
    replies &&
    pickReply(replies, { knownMoves, metMistakes, chance: Math.random() });
  if (!reply || abortSignal.aborted) return knownMoves[0]?.san ?? null;

  if (reply.isMistake) {
    addMetMistake(positionKey(reply.move.fenAfter), reply.share);
  }
  return reply.move.san;
}
