import { Chess, type Color, KING, PAWN } from "chess.js";
import { biggestThreat, exchangeGain, PIECE_VALUES } from "./exchange";
import { kingPressure } from "./king-pressure";

/** What kind of move it is, in numbers. The first five are 1 for yes, 0 for no. */
export type MoveTraits = {
  check: number;
  /** The moved piece can be taken for more than it took. */
  sacrifice: number;
  /** Swaps a piece, not a pawn, for one of the same value. */
  trade: number;
  /** Takes nothing and gives no check. */
  quiet: number;
  castle: number;
  /** How many more attacks there are around the opponent's king. */
  kingAttack: number;
  /** How many more attacks there are around the moving side's own king. */
  kingDanger: number;
  /**
   * How many more times that side guards the squares around its own king. 0
   * when the king moves, because that compares different squares. A king in the
   * middle has many pieces around it, but isn't safer there.
   */
  kingCover: number;
  /** The most the opponent can win next with a capture, in pawns' worth. */
  exposed: number;
};

/** Describes a legal move, given as squares such as "e2e4". */
export function moveTraits(fen: string, move: string): MoveTraits {
  const chess = new Chess(fen);
  const side = chess.turn();
  const before = kingPressures(chess, side);
  const played = chess.move(move);
  const { piece, to, captured, promotion } = played;
  const after = kingPressures(chess, side);

  const taken = captured ? PIECE_VALUES[captured] : 0;
  const promoted = promotion ? PIECE_VALUES[promotion] - PIECE_VALUES[PAWN] : 0;
  const lost = exchangeGain(chess, to);
  const isPieceTaken = captured !== undefined && captured !== PAWN;

  return {
    check: Number(chess.isCheck()),
    sacrifice: Number(lost > taken + promoted),
    trade: Number(isPieceTaken && lost === taken),
    quiet: Number(!captured && !chess.isCheck()),
    castle: Number(played.isKingsideCastle() || played.isQueensideCastle()),
    kingAttack: after.attack - before.attack,
    kingDanger: after.danger - before.danger,
    kingCover: piece === KING ? 0 : after.cover - before.cover,
    exposed: biggestThreat(chess),
  };
}

function kingPressures(chess: Chess, side: Color) {
  const opponent = side === "w" ? "b" : "w";
  return {
    attack: kingPressure(chess, { kingOf: opponent, by: side }),
    danger: kingPressure(chess, { kingOf: side, by: opponent }),
    cover: kingPressure(chess, { kingOf: side, by: side }),
  };
}
