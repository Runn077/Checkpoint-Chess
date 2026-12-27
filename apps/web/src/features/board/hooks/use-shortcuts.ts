import { useEffect } from "react";
import { type Hold, repeatWhileHeld } from "../hold-step";
import { OWN_KEYS_SELECTOR, SHORTCUTS } from "../shortcuts";
import { useGameStore } from "../store";

/** Runs the board's keyboard shortcuts anywhere on the page, also when held. */
export function useShortcuts() {
  const undoMove = useGameStore((state) => state.undoMove);
  const redoMove = useGameStore((state) => state.redoMove);

  useEffect(() => {
    const actions = { undoMove, redoMove };
    let held: { key: string; hold: Hold } | null = null;

    function release() {
      held?.hold.stop();
      held = null;
    }

    function runShortcut(event: KeyboardEvent) {
      // The system repeats a held key at its own speed. We use our own instead,
      // so that the board has time to show each move.
      if (event.repeat) {
        if (event.key === held?.key) event.preventDefault();
        return;
      }

      // Any other key ends a hold, because some systems don't report letting go
      // of a key while another one is down.
      release();
      const action = SHORTCUTS[event.key];
      if (!action || event.defaultPrevented || hasOtherUse(event)) return;

      event.preventDefault();
      actions[action]();
      held = { key: event.key, hold: repeatWhileHeld(action) };
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === held?.key) release();
    }

    // On window, so a piece being moved by keyboard handles its keys first.
    window.addEventListener("keydown", runShortcut);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", release);
    return () => {
      release();
      window.removeEventListener("keydown", runShortcut);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", release);
    };
    // Listing the actions replaces the listener when a code update during
    // development replaces the store. Otherwise it would keep the old game.
  }, [undoMove, redoMove]);
}

function hasOtherUse(event: KeyboardEvent) {
  // With a modifier it can be a browser shortcut, such as Alt+Left for back.
  const hasModifier =
    event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
  return hasModifier || isInOwnKeys(event.target);
}

function isInOwnKeys(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  // The message box keeps the focus after sending. Without text there is
  // nothing to move through, so the keys are free for the board.
  const isEmptyMessageBox =
    target instanceof HTMLTextAreaElement && target.value === "";
  return !isEmptyMessageBox && target.closest(OWN_KEYS_SELECTOR) !== null;
}
