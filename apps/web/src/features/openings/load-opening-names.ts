import type { OpeningLine, OpeningNames, Result } from "@chess-chat/chess-core";
import { loadOpenings } from "./load-openings";

/** Loads the openings list and works out which position has which name. */
export async function loadOpeningNames(
  abortSignal: AbortSignal,
): Promise<Result<OpeningNames>> {
  const lines = await loadOpenings(abortSignal);
  return lines.ok ? createNamesInWorker(lines.value, abortSignal) : lines;
}

function createNamesInWorker(
  lines: OpeningLine[],
  abortSignal: AbortSignal,
): Promise<Result<OpeningNames>> {
  return new Promise((resolve) => {
    if (abortSignal.aborted) {
      resolve({ ok: false, error: "Stopped." });
      return;
    }
    // Next.js: it finds the worker by this exact form and bundles it by itself.
    const worker = new Worker(
      new URL("./opening-names.worker.ts", import.meta.url),
    );

    function finish(result: Result<OpeningNames>) {
      worker.terminate();
      resolve(result);
    }

    abortSignal.addEventListener("abort", () =>
      finish({ ok: false, error: "Stopped." }),
    );
    worker.onerror = ({ message }) =>
      finish({ ok: false, error: `Naming the openings failed: ${message}` });
    worker.onmessage = ({ data }: MessageEvent<OpeningNames>) =>
      finish({ ok: true, value: data });
    worker.postMessage(lines);
  });
}
