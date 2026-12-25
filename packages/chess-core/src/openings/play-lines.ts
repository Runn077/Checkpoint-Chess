import { applyMove, type PlayedMove } from "../apply-move";
import { STARTING_FEN } from "../starting-fen";
import type { OpeningLine } from "./parse-openings";

/**
 * Plays the moves of every line from the starting position. A line with a
 * mistake in it ends before the mistake.
 */
export function playLines(lines: OpeningLine[]): PlayedMove[][] {
  // Lines share most of their moves, and working out a position is slow.
  const knownSteps = new Map<string, PlayedMove>();

  return lines.map(({ moves }) => {
    const played: PlayedMove[] = [];
    let fen = STARTING_FEN;
    for (const san of moves) {
      const step = `${fen} ${san}`;
      const move = knownSteps.get(step) ?? playMove(fen, san);
      if (move === null) break;
      knownSteps.set(step, move);
      played.push(move);
      fen = move.fenAfter;
    }
    return played;
  });
}

function playMove(fen: string, san: string): PlayedMove | null {
  const result = applyMove(fen, san);
  return result.ok ? result.value : null;
}
