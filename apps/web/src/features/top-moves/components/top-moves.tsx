// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useTopMovesViewStore } from "../view-store";
import { TopMoveList } from "./top-move-list";

/** Stockfish's best moves on the board. Folded away, it uses no Stockfish. */
export function TopMoves() {
  const { isOpen, toggle } = useTopMovesViewStore();
  const headerRef = useRef<HTMLButtonElement>(null);
  const Chevron = isOpen ? ChevronDown : ChevronRight;

  return (
    <section
      aria-label="Top moves"
      className="flex shrink-0 flex-col border-border border-b py-1 pr-4 pl-2 text-sm"
    >
      <h2 className="flex text-heading">
        <Button
          ref={headerRef}
          variant="ghost"
          size="compact"
          aria-expanded={isOpen}
          onClick={toggle}
          className="flex-1 justify-start gap-2"
        >
          <Chevron className="size-4" />
          Top moves
        </Button>
      </h2>
      {/* A played move leaves the list, so keyboard users continue from here. */}
      {isOpen && <TopMoveList onPlay={() => headerRef.current?.focus()} />}
    </section>
  );
}
