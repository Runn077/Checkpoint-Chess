import type { TimeClass } from "@checkpoint-chess/chesscom/player-games";
import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { TIME_CLASS_WORDS } from "../game-words";
import type { TimeClassCount } from "../time-class";

type TimeClassPickerProps = {
  played: TimeClassCount[];
  timeClass: TimeClass;
  onTimeClassChange: (timeClass: TimeClass) => void;
};

/** Which of the player's time classes the page is about. */
export function TimeClassPicker({
  played,
  timeClass,
  onTimeClassChange,
}: TimeClassPickerProps) {
  return (
    <SegmentedControl
      aria-label="Time control"
      options={played.map(({ timeClass }) => ({
        value: timeClass,
        label: TIME_CLASS_WORDS[timeClass],
      }))}
      value={timeClass}
      onValueChange={onTimeClassChange}
    />
  );
}
