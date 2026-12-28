import type { CommonMistake } from "../find-mistakes";
import { MistakeRow } from "./mistake-row";

type MistakeListProps = {
  mistakes: CommonMistake[];
  /** The one on the board, or null. */
  selected: CommonMistake | null;
  isSearching: boolean;
  /** Whether the whole line was searched. */
  isComplete: boolean;
  onSelect: (mistake: CommonMistake) => void;
};

/** The mistakes to choose from, in the order they can happen. */
export function MistakeList({
  mistakes,
  selected,
  isSearching,
  isComplete,
  onSelect,
}: MistakeListProps) {
  return (
    <div className="flex flex-col gap-2">
      {mistakes.length > 0 && (
        <>
          <p className="text-muted-foreground">
            Choose a mistake. Your opponent plays it, and you punish it.
          </p>
          <ul className="flex flex-col gap-1">
            {mistakes.map((mistake) => (
              <MistakeRow
                key={mistake.move.fenAfter}
                mistake={mistake}
                isSelected={mistake.move.fenAfter === selected?.move.fenAfter}
                onSelect={() => onSelect(mistake)}
              />
            ))}
          </ul>
        </>
      )}
      <p role="status" className="text-muted-foreground empty:hidden">
        {isSearching && "Looking for common mistakes"}
        {isComplete &&
          mistakes.length === 0 &&
          "No common mistakes here at these ratings. Players either do well in this line or rarely reach it."}
      </p>
    </div>
  );
}
