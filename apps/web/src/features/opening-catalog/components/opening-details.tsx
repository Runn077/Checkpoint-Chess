import {
  groupVariations,
  type OpeningGroup,
} from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { LineBoard } from "@/features/board";
import { choosingSide, lineWords } from "../line-words";
import { VariationList } from "./variation-list";

/** An opening's name and position, with its variations below. */
export function OpeningDetails({ opening }: { opening: OpeningGroup }) {
  // The same list each time, because a new one starts the lookups again.
  const variations = useMemo(() => groupVariations(opening), [opening]);
  const side = choosingSide(opening.moves);

  return (
    <>
      <div className="flex items-center gap-4">
        <LineBoard line={opening.moves.join(" ")} side={side} />
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="font-semibold text-2xl text-heading">
            {opening.name}
          </h1>
          <p className="font-mono text-muted-foreground text-sm">
            {lineWords(opening.moves)}
          </p>
        </div>
      </div>
      <section
        aria-labelledby="variations-heading"
        className="flex flex-col gap-4"
      >
        <h2
          id="variations-heading"
          className="font-semibold text-heading text-xl"
        >
          Variations
        </h2>
        {variations.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            This opening has no named variations.
          </p>
        ) : (
          <VariationList
            openingName={opening.name}
            variations={variations}
            side={side}
          />
        )}
      </section>
    </>
  );
}
