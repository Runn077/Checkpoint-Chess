import type { OpeningNames, Result } from "@chess-chat/chess-core";
import { useEffect, useState } from "react";
import { loadOpeningNames } from "../load-opening-names";

/** Loads the names of the openings. The result is null until that is done. */
export function useOpeningNames() {
  const [result, setResult] = useState<Result<OpeningNames> | null>(null);

  useEffect(() => {
    if (result !== null) return;
    const loading = new AbortController();
    void loadOpeningNames(loading.signal).then((loaded) => {
      if (loading.signal.aborted) return;
      if (!loaded.ok) console.error(loaded.error);
      setResult(loaded);
    });
    return () => loading.abort();
  }, [result]);

  return { result, tryAgain: () => setResult(null) };
}
