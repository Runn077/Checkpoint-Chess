import { LEVEL_LABELS } from "./level-labels";
import { LEVEL_SETTINGS, type Level } from "./levels";
import type { Rating } from "./uci";

/** How strong Stockfish plays, such as "Easy, about 950 Elo". */
export function strengthWords(level: Level | null, rating: Rating): string {
  if (level !== null) {
    const { approximateRating } = LEVEL_SETTINGS[level];
    return `${LEVEL_LABELS[level].name}, about ${approximateRating} Elo`;
  }
  return rating === null ? "Full strength" : `About ${rating} Elo`;
}
