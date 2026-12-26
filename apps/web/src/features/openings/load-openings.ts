import {
  type OpeningLine,
  parseOpenings,
  type Result,
} from "@checkpoint-chess/chess-core";

/** The list comes in one file per volume of the encyclopedia it follows. */
const VOLUMES = ["a", "b", "c", "d", "e"];

let loadedLines: OpeningLine[] | null = null;

/** Loads the openings list the first time it is needed, then remembers it. */
export async function loadOpenings(
  abortSignal: AbortSignal,
): Promise<Result<OpeningLine[]>> {
  if (loadedLines) return { ok: true, value: loadedLines };
  try {
    const files = await Promise.all(
      VOLUMES.map((volume) => loadVolume(volume, abortSignal)),
    );
    loadedLines = files.flatMap(parseOpenings);
    return { ok: true, value: loadedLines };
  } catch (error) {
    return { ok: false, error: `Loading the openings failed: ${error}` };
  }
}

async function loadVolume(volume: string, signal: AbortSignal) {
  const response = await fetch(`/openings/${volume}.tsv`, { signal });
  if (!response.ok) throw new Error(`${response.url}: ${response.status}`);
  return response.text();
}
