// Next.js: this file runs in the browser because the picker changes the game.
"use client";

import { AI_SIDES } from "@checkpoint-chess/chess-core";
import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { useId } from "react";
import { AI_SIDE_LABELS } from "../ai-side-labels";
import { useGameStore } from "../store";

const OPTIONS = AI_SIDES.map((side) => ({
  value: side,
  label: AI_SIDE_LABELS[side],
}));

/** Chooses which side the AI plays by itself. */
export function SidePicker() {
  const labelId = useId();
  const aiSide = useGameStore((state) => state.aiSide);
  const setAiSide = useGameStore((state) => state.setAiSide);

  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="font-medium text-sm">
        AI plays
      </span>
      <SegmentedControl
        aria-labelledby={labelId}
        options={OPTIONS}
        value={aiSide}
        onValueChange={setAiSide}
      />
    </div>
  );
}
