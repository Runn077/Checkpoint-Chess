import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { useState } from "react";
import { useRanking } from "../hooks/use-ranking";
import { variationPath } from "../paths";
import { withRest } from "../with-rest";
import { CardGrid } from "./card-grid";
import { OpeningCard } from "./opening-card";
import { RankingNote } from "./ranking-note";

/** Few enough that opening several pages in a row stays under Lichess's limit. */
const COMMON_VARIATIONS = 12;

type VariationListProps = {
  openingName: string;
  variations: OpeningGroup[];
  /** The side at the bottom of the boards. */
  side: "white" | "black";
};

/** An opening's variations, the most played first. The rest is on demand. */
export function VariationList({
  openingName,
  variations,
  side,
}: VariationListProps) {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const { found, isLoading, hasProblem } = useRanking(variations, {
    id: openingName,
    limit: COMMON_VARIATIONS,
  });
  const commonCount = Math.min(COMMON_VARIATIONS, variations.length);
  const settledCount = isShowingAll ? variations.length : commonCount;
  // Showing the rest early would move it around as the lookups go on.
  const shownCount = isLoading ? found.length : settledCount;
  const shown = withRest(found, variations).slice(0, shownCount);

  return (
    <>
      <RankingNote
        isLoading={isLoading}
        hasProblem={hasProblem}
        orderWords="Most played on Lichess first"
      />
      <CardGrid emptyCount={isLoading ? commonCount - shownCount : 0}>
        {shown.map((variation) => (
          <li key={variation.name}>
            <OpeningCard
              opening={variation}
              side={side}
              href={variationPath(openingName, variation.name)}
            />
          </li>
        ))}
      </CardGrid>
      {!isLoading && variations.length > commonCount && (
        <Button
          variant="secondary"
          aria-expanded={isShowingAll}
          onClick={() => setIsShowingAll(!isShowingAll)}
          className="self-start"
        >
          {isShowingAll ? "Show fewer" : `Show all ${variations.length}`}
        </Button>
      )}
    </>
  );
}
