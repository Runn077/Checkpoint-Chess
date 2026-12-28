/** Enough to recognize an opening. Later moves differ too much. */
const MAX_MOVES_PER_SIDE = 5;
const MAX_MOVES = MAX_MOVES_PER_SIDE * 2;

/** A move number stands before both sides' moves, as in "1. e4 e5". */
const MAX_WORDS = MAX_MOVES + MAX_MOVES_PER_SIDE;

/**
 * The moves end where fewer than this share of the games follow them. Half would
 * often leave only the first move, because the same opening can start in
 * several ways.
 */
const MIN_SHARE = 0.25;

const MOVE_NUMBER = /^\d+\.+$/;
const RESULT = /^(?:1-0|0-1|1\/2-1\/2|\*)$/;

/**
 * The most common way that some games start, move by move, in standard notation.
 * Each game is its moves as PGN. The moves are only compared as text, which is
 * quick for thousands of games, so play them to check that they are legal.
 */
export function usualMoves(pgns: string[]): string[] {
  let games = pgns.map(firstMoves);
  const usual: string[] = [];
  while (usual.length < MAX_MOVES) {
    const index = usual.length;
    const next = mostCommon(games.map((moves) => moves[index]));
    if (next === null || next.count < pgns.length * MIN_SHARE) break;
    usual.push(next.move);
    games = games.filter((moves) => moves[index] === next.move);
  }
  return usual;
}

function firstMoves(pgn: string): string[] {
  return pgn
    .split(" ", MAX_WORDS)
    .filter((word) => !MOVE_NUMBER.test(word) && !RESULT.test(word));
}

/** Leaves out games that are over. Null if all of them are. */
function mostCommon(moves: (string | undefined)[]) {
  const counts = new Map<string, number>();
  let most: { move: string; count: number } | null = null;
  for (const move of moves) {
    if (move === undefined) continue;
    const count = (counts.get(move) ?? 0) + 1;
    counts.set(move, count);
    if (most === null || count > most.count) most = { move, count };
  }
  return most;
}
