import type { OpeningGroup, PlayedMove } from "@checkpoint-chess/chess-core";
import { useEffect, useState } from "react";
import { findMainLine, type MainLine } from "../find-main-line";
import type { Side } from "../sides";

const NO_LINE: MainLine = { moves: [], status: "searching" };
const NO_MOVES: PlayedMove[] = [];

/**
 * The main line of a variation. It grows at the end while it is looked up. Keep
 * the variation the same between renders, because a new one starts over.
 */
export function useMainLine(variation: OpeningGroup, side: Side) {
  const [line, setLine] = useState(NO_LINE);
  const [knownMoves, setKnownMoves] = useState(NO_MOVES);
  const isSearching = line.status === "searching";

  useEffect(() => {
    if (!isSearching) return;
    const search = new AbortController();
    void findMainLine(variation, {
      knownMoves,
      side,
      signal: search.signal,
      onProgress: setLine,
    });
    return () => search.abort();
  }, [isSearching, variation, side, knownMoves]);

  /** Carries on from the moves that are here. */
  function retry() {
    setKnownMoves(line.moves);
    setLine({ ...line, status: "searching" });
  }

  return { line, retry };
}
