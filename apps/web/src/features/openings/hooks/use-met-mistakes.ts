import { readMetMistakes } from "../met-mistakes";
import { type MetMistakes, usePracticeStore } from "../store";

/** The common mistakes so far. None while the opponent plays the main line. */
export function useMetMistakes(): MetMistakes {
  return usePracticeStore(readMetMistakes);
}
