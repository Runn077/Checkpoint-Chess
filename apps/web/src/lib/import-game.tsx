// Next.js: a server component, such as page.tsx, can't pass functions to a
// browser component. So this browser component connects importing to the rest.
"use client";

import { ImportGameButton } from "@/features/import-game";
import { reviewGame } from "./review-game";

/** The button that imports a game and shows its analysis. */
export function ImportGame() {
  return <ImportGameButton onImport={reviewGame} />;
}
