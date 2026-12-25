import { useEffect } from "react";
import { OWN_KEYS_SELECTOR, SHORTCUTS } from "../shortcuts";
import { useGameStore } from "../store";

/** Runs the board's keyboard shortcuts anywhere on the page. */
export function useShortcuts() {
  const undoMove = useGameStore((state) => state.undoMove);
  const redoMove = useGameStore((state) => state.redoMove);

  useEffect(() => {
    const actions = { undoMove, redoMove };

    function runShortcut(event: KeyboardEvent) {
      const action = SHORTCUTS[event.key];
      if (!action || event.defaultPrevented || hasOtherUse(event)) return;

      event.preventDefault();
      actions[action]();
    }

    // On window, so a piece being moved by keyboard handles its keys first.
    window.addEventListener("keydown", runShortcut);
    return () => window.removeEventListener("keydown", runShortcut);
    // Listing the actions replaces the listener when a code update during
    // development replaces the store. Otherwise it would keep the old game.
  }, [undoMove, redoMove]);
}

function hasOtherUse(event: KeyboardEvent) {
  // With a modifier it can be a browser shortcut, such as Alt+Left for back.
  const hasModifier =
    event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
  // Holding a key counts once, like a click, so it can't undo the whole game.
  return event.repeat || hasModifier || isInOwnKeys(event.target);
}

function isInOwnKeys(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  // The message box keeps the focus after sending. Without text there is
  // nothing to move through, so the keys are free for the board.
  const isEmptyMessageBox =
    target instanceof HTMLTextAreaElement && target.value === "";
  return !isEmptyMessageBox && target.closest(OWN_KEYS_SELECTOR) !== null;
}
