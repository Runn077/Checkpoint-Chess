import type { ToolHandlers } from "@checkpoint-chess/ai";
import { createOpeningBook, findOpening } from "@checkpoint-chess/chess-core";
import { loadOpenings } from "./load-openings";
import { getPracticeState, startPractice, stopPractice } from "./practice";

/** What the AI can do with opening practice. */
export const openingToolHandlers = {
  startOpeningPractice: async ({ opening, userSide }, { abortSignal }) => {
    const lines = await loadOpenings(abortSignal);
    if (!lines.ok) {
      // Stopping it is not a problem to look into.
      if (!abortSignal.aborted) console.error(lines.error);
      return { ok: false, failure: "The openings list couldn't be loaded." };
    }

    const name = findOpening(lines.value, opening);
    if (!name.ok) {
      return {
        ok: false,
        error: `${name.error} Try another common name for it, or ask the user which opening they mean.`,
      };
    }

    startPractice(createOpeningBook(lines.value, name.value), userSide);
    return { ok: true, value: `Started practicing: ${name.value}` };
  },
  stopOpeningPractice: () => {
    if (!getPracticeState()) {
      return { ok: false, error: "The user isn't practicing an opening." };
    }
    stopPractice();
    return { ok: true, value: "Stopped the opening practice" };
  },
} satisfies Partial<ToolHandlers>;
