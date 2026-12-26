import {
  type OpeningIndex,
  popularMoves,
  shortVariationName,
  type Variation,
  variationsAt,
} from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import {
  MoveShare,
  type MoveStatsState,
  useLoadMoveStats,
  useMoveStats,
} from "@/features/move-stats";

/** Early positions have 20 moves or more, so the rest is on demand. */
const MAX_BRANCHES_AT_FIRST = 5;

type BranchesProps = {
  index: OpeningIndex;
  fen: string;
  /** The opening these moves branch from, which their names don't repeat. */
  parentName: string | null;
  /** Gets the moves from here to the selected one. */
  onSelect: (line: string[]) => void;
  /** Whether the first move starts with its own branches showing. */
  isFirstOpen?: boolean;
};

/** The moves in a position, each of which can unfold its own. */
export function Branches({
  index,
  fen,
  parentName,
  onSelect,
  isFirstOpen = false,
}: BranchesProps) {
  const [isShowingAll, setIsShowingAll] = useState(false);
  useLoadMoveStats(fen);
  const stats = useMoveStats(fen);
  const variations = branchesAt(index, fen, stats);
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
          // The order can still change while the numbers load.
          isOpenAtFirst={isFirstOpen && position === 0 && stats !== "loading"}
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

type BranchMove = Variation & {
  /** How often the move is played, from 0 to 1. Left out if unknown. */
  share?: number;
};

/** Most played first. Without numbers, the known moves in their own order. */
function branchesAt(
  index: OpeningIndex,
  fen: string,
  stats: MoveStatsState,
): BranchMove[] {
  const hasGames = typeof stats === "object" && stats.gameCount > 0;
  return hasGames ? popularMoves(index, fen, stats) : variationsAt(index, fen);
}

type BranchProps = Omit<BranchesProps, "fen" | "isFirstOpen"> & {
  variation: BranchMove;
  isOpenAtFirst: boolean;
};

function Branch({
  index,
  variation,
  parentName,
  onSelect,
  isOpenAtFirst,
}: BranchProps) {
  const { san, label, fenAfter, name, hasVariations, share } = variation;
  // Null until the user folds or unfolds it.
  const [openChoice, setOpenChoice] = useState<boolean | null>(null);
  const isOpen = openChoice ?? isOpenAtFirst;
  const Chevron = isOpen ? ChevronDown : ChevronRight;

  return (
    <li>
      <div className="flex min-w-48 items-center">
        {hasVariations ? (
          <IconButton
            label={`${isOpen ? "Hide" : "Show"} moves after ${label}`}
            icon={<Chevron className="size-4" />}
            aria-expanded={isOpen}
            onClick={() => setOpenChoice(!isOpen)}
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
            className={`min-w-0 flex-1 font-normal ${name ? "" : "text-muted-foreground"}`}
          >
            {name
              ? shortVariationName(name, parentName)
              : unnamedWords(variation)}
          </span>
          {share !== undefined && <MoveShare share={share} />}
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

/** Says where a move without its own name leads. */
function unnamedWords({ lineCount, hasVariations }: Variation) {
  if (lineCount > 0) {
    return `Leads to ${lineCount} named ${lineCount === 1 ? "line" : "lines"}`;
  }
  return hasVariations ? "Joins a named line" : "No named opening";
}
