/** The levels below Stockfish's lowest rating, from easiest to hardest. */
export const LEVELS = ["beginner", "easy", "casual"] as const;

export type Level = (typeof LEVELS)[number];

type LevelSettings = {
  /** How many moves ahead it looks. It misses what happens after that. */
  searchDepth: number;
  /** How readily it plays a worse move, in hundredths of a pawn. */
  mistakeTolerance: number;
  /** Estimated from the games below, so change it when the others change. */
  approximateRating: number;
};

/** Tuned with games between the levels and Stockfish at its lowest rating, 1320. */
export const LEVEL_SETTINGS: Record<Level, LevelSettings> = {
  beginner: { searchDepth: 1, mistakeTolerance: 140, approximateRating: 650 },
  easy: { searchDepth: 2, mistakeTolerance: 120, approximateRating: 950 },
  casual: { searchDepth: 3, mistakeTolerance: 90, approximateRating: 1150 },
};
