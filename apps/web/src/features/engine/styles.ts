import type { MoveTraits } from "@checkpoint-chess/chess-core";

/** How Stockfish likes to play, whatever its strength. */
export const STYLES = ["balanced", "aggressive", "solid", "defensive"] as const;

export type Style = (typeof STYLES)[number];

/**
 * What each trait of a move is worth to a style, in hundredths of a pawn. Below
 * 0, it avoids the trait. A style gives up no more than this for a move, so higher
 * numbers show more of the style. They were tuned with games between the styles.
 */
export type StylePreferences = Partial<MoveTraits>;

/** Null plays Stockfish's own choice. */
export const STYLE_PREFERENCES: Record<Style, StylePreferences | null> = {
  balanced: null,
  aggressive: { check: 60, sacrifice: 70, trade: -60, kingAttack: 30 },
  solid: {
    check: -30,
    sacrifice: -60,
    trade: 80,
    quiet: 40,
    castle: 40,
    kingAttack: -10,
  },
  defensive: {
    sacrifice: -20,
    castle: 80,
    exposed: -15,
    kingDanger: -25,
    kingCover: 25,
  },
};
