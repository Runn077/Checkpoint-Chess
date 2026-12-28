import type { useRanking } from "../hooks/use-ranking";
import { orderWords, type SortOrder, sortOpenings } from "../sort-openings";
import type { ListedGroup } from "../with-rest";
import { OpeningCards } from "./opening-cards";
import { RankingNote } from "./ranking-note";

type AllOpeningsProps = {
  /** The most played first. */
  openings: ListedGroup[];
  ranking: ReturnType<typeof useRanking>;
  order: SortOrder;
};

/** The openings without a search. */
export function AllOpenings({
  openings,
  ranking: { found, isLoading, hasProblem },
  order,
}: AllOpeningsProps) {
  // The name is known from the start, the place among the most played isn't.
  const isWaiting = isLoading && order.by === "top";
  // The least played ones are found last.
  const placedCount = order.isAscending ? 0 : found.length;
  const placed = isWaiting ? openings.slice(0, placedCount) : openings;
  return (
    <>
      <RankingNote
        isLoading={isLoading}
        hasProblem={hasProblem}
        orderWords={`${openings.length} openings, ${orderWords(order)}`}
      />
      <OpeningCards
        openings={sortOpenings(placed, order)}
        totalCount={openings.length}
      />
    </>
  );
}
