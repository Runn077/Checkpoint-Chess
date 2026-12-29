import { variationPath } from "../paths";
import { type PlayRole, sideToPlay } from "../play-role";
import type { ListedGroup } from "../with-rest";
import { CardGrid } from "./card-grid";
import { OpeningCard } from "./opening-card";

type VariationCardsProps = {
  openingName: string;
  openingMoves: string[];
  playRole: PlayRole;
  variations: ListedGroup[];
  /** How many cards are still to come. */
  emptyCount?: number;
};

/** A card for each variation, which leads to its lessons. */
export function VariationCards({
  openingName,
  openingMoves,
  playRole,
  variations,
  emptyCount,
}: VariationCardsProps) {
  return (
    <CardGrid emptyCount={emptyCount}>
      {variations.map((variation) => (
        <li key={variation.name}>
          <OpeningCard
            opening={variation}
            side={sideToPlay(openingMoves, playRole)}
            href={variationPath(openingName, variation.name, playRole)}
          />
        </li>
      ))}
    </CardGrid>
  );
}
