import { createVisitorLimit } from "./create-visitor-limit";

const MINUTE_MS = 60_000;

/**
 * Lookups that really go to Lichess. Saved answers don't count.
 *
 * Going quickly through a long game nobody has looked at takes about 40, and
 * opening three new openings and a lesson about as many. Lichess can refuse
 * everyone after about 60 a minute, so one visitor has to stay below that.
 */
export const LICHESS_LIMIT = { maxRequests: 50, windowMs: MINUTE_MS };

/** A player's page takes up to 5, so this is 8 players a minute. */
export const CHESSCOM_LIMIT = { maxRequests: 40, windowMs: MINUTE_MS };

export const allowLichessLookup = createVisitorLimit(LICHESS_LIMIT);

/** One limit for all chess.com routes together. */
export const allowChesscomLookup = createVisitorLimit(CHESSCOM_LIMIT);
