// Next.js: this file runs in the browser because it follows the game.
"use client";

import { useEffect, useEffectEvent } from "react";
import { useGameStore } from "@/features/board";
import { useEvaluationStore } from "@/features/evaluation";
import { readMetMistakes } from "../met-mistakes";
import { useOpeningIndexStore } from "../opening-index-store";
import { type PracticeNote, practiceNotes } from "../practice-notes";
import { usePracticeStore } from "../store";

/** Reports what to say about each new move during practice. */
export function usePracticeNotes(onNotes: (notes: PracticeNote[]) => void) {
  const report = useEffectEvent(onNotes);

  useEffect(
    () =>
      useGameStore.subscribe(({ moves, aiSide }, before) => {
        const { book } = usePracticeStore.getState();
        const isLonger = moves.length === before.moves.length + 1;
        // Redo puts back the same move, which already has its notes.
        const isRedo = moves.at(-1) === before.undoneMoves[0];
        if (!book || !isLonger || isRedo) return;

        const { result } = useOpeningIndexStore.getState();
        const names = result?.ok ? result.value.names : null;
        const notes = practiceNotes({
          book,
          names,
          moves,
          aiSide,
          metMistakes: readMetMistakes(usePracticeStore.getState()),
          analyses: useEvaluationStore.getState().analyses,
        });
        if (notes.length > 0) report(notes);
      }),
    [],
  );
}
