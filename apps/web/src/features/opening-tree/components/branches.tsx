import {
  type OpeningIndex,
  shortVariationName,
  type Variation,
  variationsAt,
} from "@chess-chat/chess-core";
import { Button } from "@chess-chat/ui/components/button";
import { IconButton } from "@chess-chat/ui/components/icon-button";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

/** Early positions have up to 20 known moves, so the rest is on demand. */
const MAX_BRANCHES_AT_FIRST = 5;

type BranchesProps = {
  index: OpeningIndex;
  fen: string;
  /** The opening these moves branch from, which their names don't repeat. */
  parentName: string | null;
  /** Gets the moves from here to the selected one. */
  onSelect: (line: string[]) => void;
  /** Whether the most usual move starts with its own branches showing. */
  isFirstOpen?: boolean;
};

/** The known moves in a position, each of which can unfold its own. */
export function Branches({
  index,
  fen,
  parentName,
  onSelect,
  isFirstOpen = false,
}: BranchesProps) {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const variations = variationsAt(index, fen);
  const hiddenCount = variations.length - MAX_BRANCHES_AT_FIRST;
  const shown = isShowingAll
    ? variations
    : variations.slice(0, MAX_BRANCHES_AT_FIRST);

  return (
    <ul>
      {shown.map((variation, position) => (
        <Branch
          key={variation.san}
          index={index}
          variation={variation}
          parentName={parentName}
          onSelect={onSelect}
          isOpenAtFirst={isFirstOpen && position === 0}
        />
      ))}
      {hiddenCount > 0 && (
        <li>
          <Button
            variant="ghost"
            size="compact"
            aria-expanded={isShowingAll}
            onClick={() => setIsShowingAll(!isShowingAll)}
            className="text-muted-foreground"
          >
            {isShowingAll ? "Show fewer" : `Show ${hiddenCount} more`}
          </Button>
        </li>
      )}
    </ul>
  );
}

type BranchProps = Omit<BranchesProps, "fen" | "isFirstOpen"> & {
  variation: Variation;
  isOpenAtFirst: boolean;
};

function Branch({
  index,
  variation,
  parentName,
  onSelect,
  isOpenAtFirst,
}: BranchProps) {
  const { san, label, fenAfter, name, lineCount, hasVariations } = variation;
  const [isOpen, setIsOpen] = useState(isOpenAtFirst);
  const Chevron = isOpen ? ChevronDown : ChevronRight;

  return (
    <li>
      <div className="flex min-w-48 items-center">
        {hasVariations ? (
          <IconButton
            label={`${isOpen ? "Hide" : "Show"} moves after ${label}`}
            icon={<Chevron className="size-4" />}
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          />
        ) : (
          // Lines the move up with the ones that have a button.
          <span className="w-9 shrink-0 pointer-coarse:w-11" />
        )}
        <Button
          variant="ghost"
          size="compact"
          onClick={() => onSelect([san])}
          className="min-w-0 flex-1 items-baseline justify-start gap-2 py-2 text-left"
        >
          <span className="shrink-0 font-mono">{label}</span>
          <span
            className={`font-normal ${name ? "" : "text-muted-foreground"}`}
          >
            {name
              ? shortVariationName(name, parentName)
              : `Leads to ${lineCount} named ${lineCount === 1 ? "line" : "lines"}`}
          </span>
        </Button>
      </div>
      {isOpen && hasVariations && (
        <div className="ml-4 border-border border-l">
          <Branches
            index={index}
            fen={fenAfter}
            parentName={name ?? parentName}
            onSelect={(line) => onSelect([san, ...line])}
          />
        </div>
      )}
    </li>
  );
}
