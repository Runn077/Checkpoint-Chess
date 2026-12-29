import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { useId } from "react";
import { StrengthPicker } from "@/features/engine";
import { SIDE_NAMES, type Side } from "../sides";

const SIDE_OPTIONS = [
  { value: "white", label: SIDE_NAMES.white },
  { value: "black", label: SIDE_NAMES.black },
] as const;

type FullGameSetupProps = {
  side: Side;
  onSideChange: (side: Side) => void;
};

/** What to choose before a full game. */
export function FullGameSetup({ side, onSideChange }: FullGameSetupProps) {
  const labelId = useId();
  return (
    <>
      <p className="text-muted-foreground">
        Play a whole game from the first move. Your opponent plays this
        variation, and then goes on at the strength you choose.
      </p>
      <div className="flex flex-col gap-2">
        <span id={labelId} className="font-medium">
          You play
        </span>
        <SegmentedControl
          aria-labelledby={labelId}
          options={SIDE_OPTIONS}
          value={side}
          onValueChange={onSideChange}
          className="self-start"
        />
      </div>
      <StrengthPicker />
    </>
  );
}
