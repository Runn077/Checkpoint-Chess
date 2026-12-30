import { z } from "zod";
import {
  askChesscom,
  explainProblems,
  type LookupOptions,
} from "./ask-chesscom";
import { oldestEnd } from "./oldest-end";
import {
  type ChesscomResult,
  playerMonthsSchema,
  usernameSchema,
} from "./player-games";

/** The part of a date such as "2026-12-26T09:30:00Z" that names its month. */
const YEAR_AND_MONTH_LENGTH = "2026-12".length;

/** The addresses of the months with games. */
const archivesSchema = z.object({ archives: z.array(z.string()) });

/**
 * Asks chess.com in which months of the last MAX_DAYS days a player has games,
 * newest first.
 */
export async function lookUpPlayerMonths(
  input: unknown,
  options: LookupOptions,
): Promise<ChesscomResult<string[]>> {
  const username = usernameSchema.safeParse(input);
  if (!username.success) return { ok: false, problem: "invalid-username" };

  return explainProblems(async () => {
    const { archives } = archivesSchema.parse(
      await askChesscom(username.data, "archives", options),
    );
    const oldestMonth = monthOf(oldestEnd());
    // Text such as "2026-12" sorts by date.
    return playerMonthsSchema
      .parse(archives.map(monthOfArchive))
      .filter((month) => month >= oldestMonth)
      .sort()
      .reverse();
  }, options.abortSignal);
}

/** The month in an address that ends like "/games/2026/12". */
function monthOfArchive(archive: string) {
  return archive.split("/").slice(-2).join("-");
}

function monthOf(time: number) {
  return new Date(time).toISOString().slice(0, YEAR_AND_MONTH_LENGTH);
}
