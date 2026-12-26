import type {
  OpeningIndex,
  OpeningLine,
  Result,
} from "@checkpoint-chess/chess-core";
import { loadOpenings } from "./load-openings";

/** Loads the openings list and works out which positions they have. */
export async function loadOpeningIndex(
  abortSignal: AbortSignal,
): Promise<Result<OpeningIndex>> {
  const lines = await loadOpenings(abortSignal);
  return lines.ok ? createIndexInWorker(lines.value, abortSignal) : lines;
}

function createIndexInWorker(
  lines: OpeningLine[],
  abortSignal: AbortSignal,
): Promise<Result<OpeningIndex>> {
  return new Promise((resolve) => {
    if (abortSignal.aborted) {
      resolve({ ok: false, error: "Stopped." });
      return;
    }
    // Next.js: it finds the worker by this exact form and bundles it by itself.
    const worker = new Worker(
      new URL("./opening-index.worker.ts", import.meta.url),
    );

    function finish(result: Result<OpeningIndex>) {
      worker.terminate();
      resolve(result);
    }

    abortSignal.addEventListener("abort", () =>
      finish({ ok: false, error: "Stopped." }),
    );
    worker.onerror = ({ message }) =>
      finish({
        ok: false,
        error: `Working through the openings failed: ${message}`,
      });
    worker.onmessage = ({ data }: MessageEvent<OpeningIndex>) =>
      finish({ ok: true, value: data });
    worker.postMessage(lines);
  });
}
