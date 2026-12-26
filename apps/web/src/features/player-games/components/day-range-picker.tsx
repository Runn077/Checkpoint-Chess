import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { DAY_RANGES, type DayRange, parseDayRange } from "../day-range";

const OPTIONS = DAY_RANGES.map((days) => ({
  value: String(days),
  label: `${days} days`,
}));

type DayRangePickerProps = {
  days: DayRange;
  onDaysChange: (days: DayRange) => void;
};

/** How many days back the page looks. */
export function DayRangePicker({ days, onDaysChange }: DayRangePickerProps) {
  return (
    <SegmentedControl
      aria-label="Games from the last"
      options={OPTIONS}
      value={String(days)}
      onValueChange={(value) => onDaysChange(parseDayRange(value))}
    />
  );
}
