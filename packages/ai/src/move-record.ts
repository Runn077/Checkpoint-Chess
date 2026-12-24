import { z } from "zod";

/** A move as the browser describes it to the AI. */
export const moveRecordSchema = z.object({
  /** Standard notation, such as Nf3. */
  san: z.string(),
  /** Whether Stockfish chose it for the AI. */
  isAiMove: z.boolean(),
});

export type MoveRecord = z.infer<typeof moveRecordSchema>;

/** Lists moves for the AI and marks its own, such as "e4 e5 (yours) Nf3". */
export function describeMoves(moves: MoveRecord[]): string {
  return moves
    .map(({ san, isAiMove }) => (isAiMove ? `${san} (yours)` : san))
    .join(" ");
}
