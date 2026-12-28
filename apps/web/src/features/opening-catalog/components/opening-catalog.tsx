// Next.js: this file runs in the browser because it loads and searches the openings.
"use client";

import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { useDeferredValue } from "react";
import { OpeningsError } from "@/features/openings";
import { useOpenings } from "../hooks/use-openings";
import { useRanking } from "../hooks/use-ranking";
import { sortOpenings } from "../sort-openings";
import { useOpeningCatalogStore } from "../store";
import { withRest } from "../with-rest";
import { AllOpenings } from "./all-openings";
import { FoundOpenings } from "./found-openings";
import { OpeningSearch } from "./opening-search";
import { SortPicker } from "./sort-picker";

/** These show one by one, before the games of the others are counted. */
const EARLY_OPENINGS = 12;

/** Every opening, to sort and search. */
export function OpeningCatalog() {
  const { openings, retry } = useOpenings();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-2xl text-heading">Openings</h1>
      {!openings && (
        <p role="status" className="text-muted-foreground text-sm">
          Loading openings
        </p>
      )}
      {openings && !openings.ok && <OpeningsError onRetry={retry} />}
      {openings?.ok && <LoadedOpenings openings={openings.value} />}
    </div>
  );
}

function LoadedOpenings({ openings }: { openings: OpeningGroup[] }) {
  // Drawing many boards takes a moment. This way it never holds up the typing.
  const query = useDeferredValue(
    useOpeningCatalogStore((state) => state.query),
  );
  const order = useOpeningCatalogStore((state) => state.order);
  const ranking = useRanking(openings, {
    id: "openings",
    limit: EARLY_OPENINGS,
    isCountingRest: true,
  });
  const listed = withRest(ranking.found, openings);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <OpeningSearch openingCount={openings.length} />
        <SortPicker />
      </div>
      {query.trim() === "" ? (
        <AllOpenings openings={listed} ranking={ranking} order={order} />
      ) : (
        <FoundOpenings openings={sortOpenings(listed, order)} query={query} />
      )}
    </>
  );
}
