import { GripHorizontal } from "lucide-react";
import type { KeyboardEvent, PointerEvent } from "react";
import { MAX_TREE_SHARE, MIN_TREE_SHARE, useOpeningTreeStore } from "../store";

/** How much one press of an arrow key moves the divider. */
const KEY_STEP = 0.05;

/** Up and down only, because left and right go through the game. */
const KEY_STEPS: Partial<Record<string, number>> = {
  ArrowUp: KEY_STEP,
  ArrowDown: -KEY_STEP,
};

type ResizeHandleProps = {
  /** Gets the height on the page that the divider was dragged to. */
  onDrag: (clientY: number) => void;
};

/** The divider above the tree. Dragging it gives the tree or the moves room. */
export function ResizeHandle({ onDrag }: ResizeHandleProps) {
  const { share, resize } = useOpeningTreeStore();

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    // Keeps the drag going when the pointer leaves the narrow divider.
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    onDrag(event.clientY);
  }

  function step(event: KeyboardEvent<HTMLDivElement>) {
    const change = KEY_STEPS[event.key];
    if (change === undefined) return;
    event.preventDefault();
    resize(share + change);
  }

  return (
    // On touch screens the area to grab also reaches over the end of the moves.
    // biome-ignore lint/a11y/useSemanticElements: an <hr> can't hold the grip.
    <div
      role="separator"
      tabIndex={0}
      aria-label="Resize variations"
      aria-orientation="horizontal"
      aria-valuenow={toPercent(share)}
      aria-valuemin={toPercent(MIN_TREE_SHARE)}
      aria-valuemax={toPercent(MAX_TREE_SHARE)}
      title="Drag to resize"
      onPointerDown={startDrag}
      onPointerMove={drag}
      onKeyDown={step}
      className="relative flex h-4 shrink-0 cursor-row-resize touch-none select-none items-center justify-center text-muted-foreground outline-none transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none pointer-coarse:h-6 pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-top-5 pointer-coarse:before:bottom-0"
    >
      <GripHorizontal className="size-4" />
    </div>
  );
}

function toPercent(share: number) {
  return Math.round(share * 100);
}
