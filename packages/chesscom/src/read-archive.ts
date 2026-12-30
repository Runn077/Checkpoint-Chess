import { z } from "zod";
import { type ArchivedGame, archivedGameSchema } from "./archived-game";

/** Each game is checked by itself, so that an unusual one can be skipped. */
const archiveSchema = z.object({ games: z.array(z.unknown()) });

/**
 * Reads the games in chess.com's answer for one month, and skips the ones we
 * can't read, such as a game of a new type. Throws if the answer isn't a list
 * of games, or if we can't read any of them.
 */
export function readArchive(answer: unknown): ArchivedGame[] {
  const { games } = archiveSchema.parse(answer);
  const readable: ArchivedGame[] = [];
  const reasons = new Set<string>();
  for (const game of games) {
    const result = archivedGameSchema.safeParse(game);
    if (result.success) readable.push(result.data);
    else for (const issue of result.error.issues) reasons.add(reasonOf(issue));
  }

  const skippedCount = games.length - readable.length;
  if (skippedCount === 0) return readable;

  const summary = `Can't read ${skippedCount} of ${games.length} chess.com games. ${[...reasons].join("; ")}`;
  // Then chess.com probably changed its answers. An empty list would wrongly
  // say that the player has no games.
  if (readable.length === 0) throw new Error(summary);
  console.warn(summary);
  return readable;
}

/** Names the field and what we expected, never its value: it can be a name. */
function reasonOf({ path, message }: z.core.$ZodIssue) {
  return `${path.join(".") || "game"}: ${message}`;
}
