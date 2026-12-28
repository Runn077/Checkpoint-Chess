import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { useEffect, useState } from "react";
import { EMPTY_LINE, findMainLine } from "../find-main-line";
import type { Side } from "../sides";

/**
 * The main line of a variation. It grows at the end while it is looked up. Keep
 * the variation the same between renders, because a new one starts over.
 */
export function useMainLine(variation: OpeningGroup, side: Side) {
  const [line, setLine] = useState(EMPTY_LINE);
  const [knownLine, setKnownLine] = useState(EMPTY_LINE);
  const isSearching = line.status === "searching";

  useEffect(() => {
    if (!isSearching) return;
    const search = new AbortController();
    void findMainLine(variation, {
      knownLine,
      side,
      signal: search.signal,
      onProgress: setLine,
    });
    return () => search.abort();
  }, [isSearching, variation, side, knownLine]);

  /** Carries on from the moves that are here. */
  function retry() {
    setKnownLine(line);
    setLine({ ...line, status: "searching" });
  }

  return { line, retry };
}
