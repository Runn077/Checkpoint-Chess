import { groupOpenings } from "@checkpoint-chess/chess-core";
import { useEffect } from "react";
import { loadOpenings } from "@/features/openings";
import { useOpeningCatalogStore } from "../store";

/** Every opening of the list. It loads them the first time. */
export function useOpenings() {
  const openings = useOpeningCatalogStore((state) => state.openings);
  const isNeeded = openings === null;

  useEffect(() => {
    if (!isNeeded) return;
    const loading = new AbortController();
    void loadOpenings(loading.signal).then((lines) => {
      if (loading.signal.aborted) return;
      if (!lines.ok) console.error(lines.error);
      useOpeningCatalogStore.setState({
        openings: lines.ok
          ? { ok: true, value: groupOpenings(lines.value) }
          : lines,
      });
    });
    return () => loading.abort();
  }, [isNeeded]);

  return {
    openings,
    retry: () => useOpeningCatalogStore.setState({ openings: null }),
  };
}
