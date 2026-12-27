import type { StepAction } from "./hold-step";

/** What each key does, as an action of the game store. */
export const SHORTCUTS: Partial<Record<string, StepAction>> = {
  ArrowLeft: "undoMove",
  ArrowRight: "redoMove",
};

/** Where keys already have a use: text fields, sliders, options and menus. */
export const OWN_KEYS_SELECTOR =
  "input, textarea, select, [contenteditable], [role='dialog'], [role='menu']";
