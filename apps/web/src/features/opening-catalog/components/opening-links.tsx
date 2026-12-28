import { choosingSide } from "../line-words";
import { openingPath } from "../paths";
import type { ListedGroup } from "../with-rest";
import { OpeningCard } from "./opening-card";

/** A card for each opening, which leads to its variations. Goes in a CardGrid. */
export function OpeningLinks({ openings }: { openings: ListedGroup[] }) {
  return openings.map((opening) => (
    <li key={opening.name}>
      <OpeningCard
        opening={opening}
        side={choosingSide(opening.moves)}
        href={openingPath(opening.name)}
      />
    </li>
  ));
}
