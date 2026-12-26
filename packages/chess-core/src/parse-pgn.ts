import { Chess } from "chess.js";
import { applyMove, type PlayedMove } from "./apply-move";
import type { FinishedGame } from "./finished-game";
import type { Result } from "./result";
import { STARTING_FEN } from "./starting-fen";

/** What Lichess calls normal chess. Other sites leave the variant out. */
const STANDARD_VARIANT = "standard";

/** Web pages can use these for spaces, and chess.js can't read them. */
const NON_BREAKING_SPACES = /\u00a0/g;

/** PGN's sign for a name that isn't known. */
const UNKNOWN_NAME = "?";

/** A detail about the game, such as [White "Anna"], or a {comment}. */
const DETAIL_OR_COMMENT = /^\s*\[.*$|\{[^}]*\}/gm;

/**
 * Reads the moves and players of one game from PGN, the text format chess sites
 * use to save games. Clock times, comments and side variations are left out. The errors are
 * written for the person who pasted the text.
 */
export function parsePgn(pgn: string): Result<FinishedGame> {
  const chess = new Chess();
  try {
    chess.loadPgn(
      withoutComments(pgn.replace(NON_BREAKING_SPACES, " ")).trim(),
    );
  } catch {
    // chess.js throws on text it can't read, but for us it's an expected case.
    return {
      ok: false,
      error:
        "This text couldn't be read as a game. Copy the whole PGN of one game and try again.",
    };
  }

  const {
    FEN: startFen,
    Variant: variant,
    White: white,
    Black: black,
  } = chess.getHeaders();
  const hasOtherStart = startFen !== undefined && startFen !== STARTING_FEN;
  const hasOtherRules =
    variant !== undefined && variant.toLowerCase() !== STANDARD_VARIANT;
  if (hasOtherStart || hasOtherRules) {
    return {
      ok: false,
      error:
        "Only standard chess games from the normal starting position can be imported.",
    };
  }
  const moves = playMoves(chess.history());
  if (!moves.ok) return moves;
  const players = { white: knownName(white), black: knownName(black) };
  return { ok: true, value: { moves: moves.value, players } };
}

function knownName(name = UNKNOWN_NAME): string | null {
  const trimmed = name.trim();
  return trimmed === "" || trimmed === UNKNOWN_NAME ? null : trimmed;
}

/**
 * chess.js reads only one comment after a move, but Lichess writes two in a
 * game it analyzed. A name in the details can hold a brace, so those stay.
 */
function withoutComments(pgn: string) {
  return pgn.replace(DETAIL_OR_COMMENT, (match) =>
    match.startsWith("{") ? " " : match,
  );
}

/** Plays a game's moves from the starting position, to check each of them. */
function playMoves(sans: string[]): Result<PlayedMove[]> {
  if (sans.length === 0) {
    return { ok: false, error: "This game has no moves." };
  }

  const moves: PlayedMove[] = [];
  let fen = STARTING_FEN;
  for (const san of sans) {
    const played = applyMove(fen, san);
    if (!played.ok) return played;
    moves.push(played.value);
    fen = played.value.fenAfter;
  }
  return { ok: true, value: moves };
}
