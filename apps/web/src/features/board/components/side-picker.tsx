import { AI_SIDES } from "@chess-chat/chess-core";
import { SegmentedControl } from "@chess-chat/ui/components/segmented-control";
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
    <div className="flex items-center gap-2">
      <span id={labelId} className="font-medium text-muted-foreground text-sm">
        {/* A phone has room for one word beside the picker. */}
        AI<span className="sr-only sm:not-sr-only"> plays</span>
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
