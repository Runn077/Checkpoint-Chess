// Saves the numbers that the Openings page needs, so that its visitors don't
// have to wait for Lichess. Run it with `pnpm save-move-stats` to refresh them.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import {
  groupOpenings,
  parseOpenings,
  playMoves,
  positionKey,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { lookUpMoveStats } from "@checkpoint-chess/lichess";
import type { SavedMoveStats } from "@checkpoint-chess/lichess/move-stats";
import { ALL_RATINGS } from "../src/features/move-stats/store";
import {
  OPENINGS_RANKING,
  rankOpenings,
} from "../src/features/opening-catalog/rank-openings";
import { createPatientLookup } from "./patient-lookup";

const OPENINGS_FOLDER = new URL("../public/openings/", import.meta.url);
const SAVED_STATS_FILE = new URL(
  "../public/move-stats/positions.json",
  import.meta.url,
);

/** Tells the script apart from visitors, who take turns. */
const VISITOR = "save-move-stats";

/** Nothing cancels this script except stopping it. */
const { signal } = new AbortController();

async function readOpenings() {
  const files = (await readdir(OPENINGS_FOLDER)).filter((name) =>
    name.endsWith(".tsv"),
  );
  const lists = await Promise.all(
    files
      .sort()
      .map((name) => readFile(new URL(name, OPENINGS_FOLDER), "utf8")),
  );
  return groupOpenings(lists.flatMap(parseOpenings));
}

/** Ranks the openings as the page does, and keeps every answer on the way. */
async function findStats(): Promise<SavedMoveStats> {
  const saved: SavedMoveStats = {};
  const lookUp = createPatientLookup({
    ask: (fen) =>
      lookUpMoveStats(
        { fen, ratingRange: ALL_RATINGS },
        { visitor: VISITOR, abortSignal: signal },
      ),
    wait: (ms) => wait(ms),
  });

  await rankOpenings(await readOpenings(), {
    ...OPENINGS_RANKING,
    signal,
    onProgress: () => {},
    lookUpGames: async (moves) => {
      const fen = playMoves(STARTING_FEN, moves).at(-1)?.fenAfter;
      const position = positionKey(fen ?? STARTING_FEN);
      const stats = saved[position] ?? (await lookUp(position));
      saved[position] = stats;
      return stats;
    },
  });
  return saved;
}

/** One position per line, so a refresh is easy to compare. */
function toJson(saved: SavedMoveStats): string {
  const lines = Object.entries(saved)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(
      ([position, stats]) =>
        `${JSON.stringify(position)}:${JSON.stringify(stats)}`,
    );
  return `{\n${lines.join(",\n")}\n}\n`;
}

try {
  const saved = await findStats();
  // Only a complete run gets here, so a failed one leaves the old file alone.
  await writeFile(SAVED_STATS_FILE, toJson(saved));
  console.info(`Saved ${Object.keys(saved).length} positions.`);
} catch (error) {
  console.error("Nothing was saved. Try again later.", error);
  process.exitCode = 1;
}
