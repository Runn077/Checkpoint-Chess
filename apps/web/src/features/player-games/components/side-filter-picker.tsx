import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { SIDE_FILTER_WORDS } from "../game-words";
import { SIDE_FILTERS, type SideFilter } from "../side-filter";

const OPTIONS = SIDE_FILTERS.map((filter) => ({
  value: filter,
  label: SIDE_FILTER_WORDS[filter],
}));

type SideFilterPickerProps = {
  sideFilter: SideFilter;
  onSideFilterChange: (sideFilter: SideFilter) => void;
};

/** Which side the player had in the openings that show. */
export function SideFilterPicker({
  sideFilter,
  onSideFilterChange,
}: SideFilterPickerProps) {
  return (
    <SegmentedControl
      aria-label="Side the player had"
      options={OPTIONS}
      value={sideFilter}
      onValueChange={onSideFilterChange}
    />
  );
}
