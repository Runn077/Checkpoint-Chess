// Next.js: this file runs in the browser because it follows a setting. It says so
// itself because board-screen.tsx, on the server, also imports this feature.
"use client";

import { useStrengthStore } from "../strength-store";
import { strengthWords } from "../strength-words";

/** How strong Stockfish plays now, such as "Easy, about 950 Elo". */
export function useStrengthWords(): string {
  return useStrengthStore(({ level, rating }) => strengthWords(level, rating));
}
