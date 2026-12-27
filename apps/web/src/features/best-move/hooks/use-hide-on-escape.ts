// Next.js: this file runs in the browser because it listens for a key. It says
// so itself because board-screen.tsx, on the server, also imports this feature.
"use client";

import { useEffect } from "react";
import { hideMove } from "../store";

/** Hides the arrow when Escape is pressed, unless the key closed a menu. */
export function useHideOnEscape() {
  useEffect(() => {
    function hideOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) hideMove();
    }
    window.addEventListener("keydown", hideOnEscape);
    return () => window.removeEventListener("keydown", hideOnEscape);
  }, []);
}
