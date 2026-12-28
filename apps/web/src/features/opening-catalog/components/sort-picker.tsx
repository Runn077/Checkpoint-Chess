import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { ArrowDown, ArrowUp } from "lucide-react";
import { FIRST_ORDERS, orderWords, reverseOrder } from "../sort-openings";
import { useOpeningCatalogStore } from "../store";

const OPTIONS = [
  { value: "top", label: "Top" },
  { value: "name", label: "Alphabetical" },
] as const;

/** Chooses what the openings are sorted by, and in which direction. */
export function SortPicker() {
  const order = useOpeningCatalogStore((state) => state.order);
  const setOrder = useOpeningCatalogStore((state) => state.setOrder);
  const reversed = reverseOrder(order);
  const Arrow = order.isAscending ? ArrowUp : ArrowDown;
  return (
    <div className="flex items-center gap-1">
      <SegmentedControl
        aria-label="Sort by"
        options={OPTIONS}
        value={order.by}
        onValueChange={(by) => setOrder(FIRST_ORDERS[by])}
      />
      <IconButton
        label={`Sort ${orderWords(reversed)}`}
        icon={<Arrow className="size-4" />}
        onClick={() => setOrder(reversed)}
      />
    </div>
  );
}
