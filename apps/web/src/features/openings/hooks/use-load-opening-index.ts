import { useEffect } from "react";
import { loadOpeningIndex } from "../load-opening-index";
import { useOpeningIndexStore } from "../opening-index-store";

/** Loads the known openings into their store. Use it in one component only. */
export function useLoadOpeningIndex() {
  const isNeeded = useOpeningIndexStore(({ result }) => result === null);

  useEffect(() => {
    if (!isNeeded) return;
    const loading = new AbortController();
    void loadOpeningIndex(loading.signal).then((result) => {
      if (loading.signal.aborted) return;
      if (!result.ok) console.error(result.error);
      useOpeningIndexStore.setState({ result });
    });
    return () => loading.abort();
  }, [isNeeded]);
}
