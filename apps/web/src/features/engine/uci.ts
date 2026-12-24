// Stockfish talks in lines of text called UCI, the standard for chess engines.

const BEST_MOVE_LINE = /^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/;

/** The commands that ask for the best move in a position. */
export function searchCommands(fen: string, thinkMs: number): string[] {
  return [`position fen ${fen}`, `go movetime ${thinkMs}`];
}

/** Reads the chosen move, such as "e2e4" or "e7e8q". Null for any other line. */
export function parseBestMove(line: string): string | null {
  return BEST_MOVE_LINE.exec(line)?.[1] ?? null;
}
