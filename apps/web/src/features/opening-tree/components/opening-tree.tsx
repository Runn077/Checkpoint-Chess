// Next.js: this file runs in the browser because it follows the game.
"use client";

import {
  nameOpening,
  type OpeningIndex,
  variationsAt,
} from "@chess-chat/chess-core";
import { Button } from "@chess-chat/ui/components/button";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useGameStore } from "@/features/board";
import { OpeningsError, useOpeningIndexStore } from "@/features/openings";
import { playLine } from "../play-line";
import { useOpeningTreeStore } from "../store";
import { Branches } from "./branches";
import { ResizeHandle } from "./resize-handle";

/**
 * The named openings that can still come from the current position, as a tree of
 * moves. Selecting a move plays the line up to it.
 */
export function OpeningTree() {
  const { isOpen, share, toggle, resize } = useOpeningTreeStore();
  const result = useOpeningIndexStore((state) => state.result);
  const hasVariations = useGameStore(
    ({ fen }) =>
      result?.ok === true && variationsAt(result.value, fen).length > 0,
  );
  const hasMoves = useGameStore(
    ({ moves, undoneMoves }) => moves.length + undoneMoves.length > 0,
  );
  const isFilling = isOpen && hasVariations;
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
      className={`flex flex-col border-border border-t text-sm ${isFilling ? "min-h-20 flex-1" : "shrink-0"}`}
      // The list of moves grows by 1, so this gives the tree its share.
      style={canResize ? { flexGrow: share / (1 - share) } : undefined}
    >
      {canResize && <ResizeHandle onDrag={resizeTo} />}
      <h2 className="flex px-2 py-1">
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
      {isOpen && (
        <div className="min-h-0 flex-1 overflow-auto px-4 pb-2">
          {!result && (
            <p role="status" className="text-muted-foreground">
              Loading openings
            </p>
          )}
          {result && !result.ok && <OpeningsError />}
          {result?.ok && (
            <CurrentVariations
              index={result.value}
              hasVariations={hasVariations}
              onSelect={selectLine}
            />
          )}
        </div>
      )}
    </section>
  );
}

type CurrentVariationsProps = {
  index: OpeningIndex;
  hasVariations: boolean;
  onSelect: (line: string[]) => void;
};

function CurrentVariations({
  index,
  hasVariations,
  onSelect,
}: CurrentVariationsProps) {
  const fen = useGameStore((state) => state.fen);
  const moves = useGameStore((state) => state.moves);

  if (!hasVariations) {
    return (
      <p className="text-muted-foreground">
        No named variations from here. Go back to an earlier move to see some.
      </p>
    );
  }

  return (
    // The key folds the tree again when the position changes.
    <Branches
      key={fen}
      index={index}
      fen={fen}
      parentName={nameOpening(index.names, moves)}
      onSelect={onSelect}
      isFirstOpen
    />
  );
}
