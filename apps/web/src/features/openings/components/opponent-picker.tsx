import type { OpponentPlay } from "@checkpoint-chess/ai";
import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { useId } from "react";
import { usePracticeStore } from "../store";

const OPTIONS: { value: OpponentPlay; label: string }[] = [
  { value: "mainLine", label: "Main line" },
  { value: "commonMistakes", label: "Common mistakes" },
];

/** Chooses how the opponent answers during practice. */
export function OpponentPicker() {
  const labelId = useId();
  const opponentPlay = usePracticeStore((state) => state.opponentPlay);
  const setOpponentPlay = usePracticeStore((state) => state.setOpponentPlay);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span id={labelId} className="text-muted-foreground">
        Opponent plays
      </span>
      <SegmentedControl
        aria-labelledby={labelId}
        options={OPTIONS}
        value={opponentPlay}
        onValueChange={setOpponentPlay}
      />
    </div>
  );
}
