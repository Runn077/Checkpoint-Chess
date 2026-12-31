// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects the lesson to the board.
"use client";

import { type PlayedMove, UNKNOWN_PLAYERS } from "@checkpoint-chess/chess-core";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { useBoardViewStore, useGameStore } from "@/features/board";
import { VariationLesson } from "@/features/opening-lesson";
import { BOARD_PATH } from "./paths";
import { reviewGame } from "./review-game";
import { TABS, useSidePanelStore } from "./side-panel-store";
import { SourceLine } from "./source-line";

type LessonScreenProps = Omit<
  ComponentProps<typeof VariationLesson>,
  "onAnalyze" | "footer"
>;

/** A variation's lessons. Any position of them can be opened on the board. */
export function LessonScreen(props: LessonScreenProps) {
  const router = useRouter();

  function analyze(moves: PlayedMove[], side: "white" | "black") {
    useBoardViewStore.getState().showFrom(side);
    reviewGame({ moves, players: UNKNOWN_PLAYERS });
    // The person wants to go on from here, not to step through from the start.
    useGameStore.getState().goToMove(moves.length);
    useSidePanelStore.getState().setTab(TABS.moves);
    router.push(BOARD_PATH);
  }

  return (
    <VariationLesson {...props} onAnalyze={analyze} footer={<SourceLine />} />
  );
}
