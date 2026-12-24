import { Chess, type PieceSymbol, QUEEN, WHITE } from "chess.js";
import type { Result } from "./result";

export type Move = {
  from: string;
  to: string;
  /** What a pawn becomes on the last rank. A queen if left out. */
  promotion?: Exclude<PieceSymbol, "p" | "k">;
};

export type PlayedMove = {
  from: string;
  to: string;
  /** The move in standard notation, such as Bc4. */
  san: string;
  /** The move with its number, such as "3. Bc4", or "3... Bc5" for Black. */
  label: string;
  fenBefore: string;
  fenAfter: string;
};

/**
 * Plays a move, given as squares or in standard notation such as "Nf3".
 * Returns an error if it isn't legal.
 */
export function applyMove(
  fen: string,
  move: Move | string,
): Result<PlayedMove> {
  const chess = new Chess(fen);
  const number = `${chess.moveNumber()}${chess.turn() === WHITE ? "." : "..."}`;
  const illegal = {
    ok: false,
    error: `${describeMove(move)} is not legal in this position.`,
  } as const;

  try {
    // chess.js ignores the promotion unless a pawn reaches the last rank.
    const { from, to, san, before, after } = chess.move(
      typeof move === "string" ? move : { promotion: QUEEN, ...move },
    );
    // chess.js reads "--" as passing the turn, which chess doesn't allow.
    if (from === to) return illegal;

    return {
      ok: true,
      value: {
        from,
        to,
        san,
        label: `${number} ${san}`,
        fenBefore: before,
        fenAfter: after,
      },
    };
  } catch {
    // chess.js throws on an illegal move, but for us it's an expected case.
    return illegal;
  }
}

function describeMove(move: Move | string) {
  return typeof move === "string" ? move : `${move.from} to ${move.to}`;
}
