// Next.js: this file runs in the browser because it follows the game.
"use client";

import {
  nameOpening,
  type OpeningIndex,
  variationsAt,
} from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useGameStore } from "@/features/board";
import {
  MoveStatsNote,
  RatingFilter,
  useIsPlayedOut,
  useMoveStats,
} from "@/features/move-stats";
import { OpeningsError, useOpeningIndexStore } from "@/features/openings";
import { playLine } from "../play-line";
import { useOpeningTreeStore } from "../store";
import { Branches } from "./branches";
import { ResizeHandle } from "./resize-handle";

/**
 * The moves that can come next, as a tree with the openings they lead to and how
 * often they are played. Selecting a move plays the line up to it.
 */
export function OpeningTree() {
  const { isOpen, share, toggle, resize } = useOpeningTreeStore();
  const result = useOpeningIndexStore((state) => state.result);
  const index = result?.ok ? result.value : null;
  const hasBranches = useHasBranches(index);
  const hasMoves = useGameStore(
    ({ moves, undoneMoves }) => moves.length + undoneMoves.length > 0,
  );
  const isFilling = isOpen && hasBranches;
  const canResize = isFilling && hasMoves;
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLButtonElement>(null);
  const Chevron = isOpen ? ChevronDown : ChevronRight;

  function selectLine(line: string[]) {
    playLine(line);
    // The selected move leaves the tree, so keyboard users continue from here.
    headerRef.current?.focus();
  }

  function resizeTo(clientY: number) {
    if (!sectionRef.current) return;
    const { bottom, height } = sectionRef.current.getBoundingClientRect();
    // The height now stands for the share now, so the new ones match too.
    resize((share * (bottom - clientY)) / height);
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Variations"
      className={`flex flex-col border-border border-t text-sm ${isFilling ? "min-h-36 flex-1" : "shrink-0"}`}
      // The list of moves grows by 1, so this gives the tree its share.
      style={canResize ? { flexGrow: share / (1 - share) } : undefined}
    >
      {canResize && <ResizeHandle onDrag={resizeTo} />}
      <div className="flex items-center gap-2 py-1 pr-4 pl-2">
        <h2 className="flex flex-1 text-heading">
          <Button
            ref={headerRef}
            variant="ghost"
            size="compact"
            aria-expanded={isOpen}
            onClick={toggle}
            className="flex-1 justify-start gap-2"
          >
            <Chevron className="size-4" />
            Variations
          </Button>
        </h2>
        {isOpen && index && <RatingFilter />}
      </div>
      {isOpen && (
        <div className="min-h-0 flex-1 overflow-auto px-4 pb-2">
          {!result && (
            <p role="status" className="text-muted-foreground">
              Loading openings
            </p>
          )}
          {result && !result.ok && <OpeningsError />}
          {index && (
            <CurrentBranches
              index={index}
              hasBranches={hasBranches}
              onSelect={selectLine}
            />
          )}
        </div>
      )}
    </section>
  );
}

/** Whether the current position has known moves, or may still turn out to. */
function useHasBranches(index: OpeningIndex | null) {
  const fen = useGameStore((state) => state.fen);
  const moves = useGameStore((state) => state.moves);
  const stats = useMoveStats(fen);
  const isPlayedOut = useIsPlayedOut(moves.map(({ fenAfter }) => fenAfter));
  if (!index) return false;
  const hasVariations = variationsAt(index, fen).length > 0;
  return hasVariations || (stats !== "unavailable" && !isPlayedOut);
}

type CurrentBranchesProps = {
  index: OpeningIndex;
  hasBranches: boolean;
  onSelect: (line: string[]) => void;
};

function CurrentBranches({
  index,
  hasBranches,
  onSelect,
}: CurrentBranchesProps) {
  const fen = useGameStore((state) => state.fen);
  const moves = useGameStore((state) => state.moves);
  const stats = useMoveStats(fen);

  return (
    <>
      {(hasBranches || stats === "unavailable") && (
        <MoveStatsNote stats={stats} />
      )}
      {hasBranches ? (
        // The key folds the tree again when the position changes.
        <Branches
          key={fen}
          index={index}
          fen={fen}
          parentName={nameOpening(index.names, moves)}
          onSelect={onSelect}
          isFirstOpen
        />
      ) : (
        <p className="text-muted-foreground">
          No known moves from here. Go back to an earlier move to see some.
        </p>
      )}
    </>
  );
}
