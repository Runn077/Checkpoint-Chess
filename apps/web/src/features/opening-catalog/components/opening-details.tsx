import {
  groupVariations,
  type OpeningGroup,
} from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { LineBoard } from "@/features/board";
import { usePlayRole } from "../hooks/use-play-role";
import { lineWords } from "../line-words";
import { sideToPlay } from "../play-role";
import { AnswerList } from "./answer-list";
import { RolePicker } from "./role-picker";
import { VariationList } from "./variation-list";
import { VariationSection } from "./variation-section";

/** An opening's name and position, with its variations below. */
export function OpeningDetails({ opening }: { opening: OpeningGroup }) {
  // The same list each time, because a new one starts the lookups again.
  const variations = useMemo(() => groupVariations(opening), [opening]);
  const role = usePlayRole();
  const side = sideToPlay(opening.moves, role);
  const List = role === "learn" ? VariationList : AnswerList;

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
      {variations.length === 0 ? (
        <VariationSection heading="Variations">
          <p className="text-muted-foreground text-sm">
            This opening has no named variations.
          </p>
        </VariationSection>
      ) : (
        <>
          <RolePicker openingName={opening.name} role={role} />
          <List opening={opening} variations={variations} />
        </>
      )}
    </>
  );
}
