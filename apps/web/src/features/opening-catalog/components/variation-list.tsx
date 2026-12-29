import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { useState } from "react";
import { useCommonVariations } from "../hooks/use-common-variations";
import { RankingNote } from "./ranking-note";
import { VariationCards } from "./variation-cards";
import { VariationSection } from "./variation-section";

type VariationListProps = {
  opening: OpeningGroup;
  variations: OpeningGroup[];
};

/** An opening's variations, the most played first. The rest is on demand. */
export function VariationList({ opening, variations }: VariationListProps) {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const { common, commonCount, rest, isLoading, hasProblem } =
    useCommonVariations(opening.name, variations);

  return (
    <VariationSection heading="Variations">
      <RankingNote
        isLoading={isLoading}
        hasProblem={hasProblem}
        orderWords="Most played on Lichess first"
      />
      <VariationCards
        openingName={opening.name}
        openingMoves={opening.moves}
        playRole="learn"
        variations={isShowingAll ? [...common, ...rest] : common}
        emptyCount={commonCount - common.length}
      />
      {rest.length > 0 && (
        <Button
          variant="secondary"
          aria-expanded={isShowingAll}
          onClick={() => setIsShowingAll(!isShowingAll)}
          className="self-start"
        >
          {isShowingAll ? "Show fewer" : `Show all ${variations.length}`}
        </Button>
      )}
    </VariationSection>
  );
}
