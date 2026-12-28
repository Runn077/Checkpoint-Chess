import { searchOpenings } from "@checkpoint-chess/chess-core";
import type { ListedGroup } from "../with-rest";
import { OpeningCards } from "./opening-cards";

type FoundOpeningsProps = {
  /** All openings, sorted. */
  openings: ListedGroup[];
  query: string;
};

/** The openings that match the search. */
export function FoundOpenings({ openings, query }: FoundOpeningsProps) {
  const found = searchOpenings(openings, query);
  return (
    <>
      <p role="status" className="text-muted-foreground text-sm">
        {resultWords(found.length)}
      </p>
      <OpeningCards openings={found} />
    </>
  );
}

function resultWords(count: number): string {
  if (count === 0) return "No opening matches. Check the spelling.";
  return count === 1 ? "1 opening" : `${count} openings`;
}
