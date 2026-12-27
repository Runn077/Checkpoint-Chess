import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import {
  type ComponentProps,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
} from "react";
import { type Hold, repeatWhileHeld, type StepAction } from "../hold-step";
import { useGameStore } from "../store";

type StepButtonProps = Pick<
  ComponentProps<typeof IconButton>,
  "label" | "icon" | "disabled"
> & { action: StepAction };

/** Undoes or redoes with a press, and keeps going while it is held. */
export function StepButton({ action, ...props }: StepButtonProps) {
  const step = useGameStore((state) => state[action]);
  const holdRef = useRef<Hold | null>(null);

  useEffect(() => {
    function release() {
      holdRef.current?.stop();
    }

    // On window, because the button gets no events once it is disabled, and the
    // pointer can leave it before it is released.
    const events = ["pointerup", "pointercancel", "blur"];
    for (const event of events) window.addEventListener(event, release);
    return () => {
      release();
      for (const event of events) window.removeEventListener(event, release);
    };
  }, []);

  function handlePointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    holdRef.current?.stop();
    holdRef.current = repeatWhileHeld(action);
  }

  function handleClick(event: MouseEvent) {
    // Letting go after holding is a click too, but the steps are already done.
    // Clicks by keyboard have no detail and can't be the end of a hold.
    const isEndOfHold = event.detail > 0 && holdRef.current?.hasRepeated();
    if (!isEndOfHold) step();
  }

  return (
    <IconButton
      {...props}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      // A long press on a phone would otherwise open a menu, select or scroll.
      onContextMenu={(event) => event.preventDefault()}
      className="touch-none select-none"
    />
  );
}
