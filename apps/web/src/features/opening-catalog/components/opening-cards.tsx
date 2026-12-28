import { Button } from "@checkpoint-chess/ui/components/button";
import { useOpeningCatalogStore } from "../store";
import type { ListedGroup } from "../with-rest";
import { CardGrid } from "./card-grid";
import { OpeningLinks } from "./opening-links";

type OpeningCardsProps = {
  /** The openings in order, as far as their place is known. */
  openings: ListedGroup[];
  /** How many there will be. Empty cards keep the places of the others. */
  totalCount?: number;
};

/** The first openings, and a button for more. */
export function OpeningCards({
  openings,
  totalCount = openings.length,
}: OpeningCardsProps) {
  const shownCount = useOpeningCatalogStore((state) => state.shownCount);
  const showMore = useOpeningCatalogStore((state) => state.showMore);
  const shown = openings.slice(0, shownCount);
  return (
    <>
      <CardGrid emptyCount={Math.min(shownCount, totalCount) - shown.length}>
        <OpeningLinks openings={shown} />
      </CardGrid>
      {totalCount > shownCount && (
        <Button variant="secondary" onClick={showMore} className="self-start">
          Show more
        </Button>
      )}
    </>
  );
}
