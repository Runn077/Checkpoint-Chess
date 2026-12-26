import { describe, expect, it } from "vitest";
import { parsePgn } from "./parse-pgn";
import { STARTING_FEN } from "./starting-fen";

const CHESS_COM_PGN = `[Event "Live Chess"]
[Site "Chess.com"]
[White "first"]
[Black "second"]
[Result "1-0"]
[TimeControl "180+2"]
[Termination "first won by resignation"]

1. e4 {[%clk 0:02:59.9]} 1... e5 {[%clk 0:02:58]} 2. Nf3 {[%clk 0:02:55.1]} 1-0`;

const LICHESS_PGN = `[Event "Rated blitz game"]
[Variant "Standard"]
[Result "0-1"]

1. e4 { [%eval 0.17] [%clk 0:03:00] } 1... c5?! { (0.17 → 0.6) Inaccuracy. e5 was best. } { [%clk 0:03:00] } (1... e5 2. Nf3 Nc6) 2. Nf3 $6 0-1`;

function sansOf(pgn: string) {
  const result = parsePgn(pgn);
  return result.ok ? result.value.moves.map(({ san }) => san) : result.error;
}

describe("parsePgn", () => {
  it.each([
    ["a chess.com game with clock times", CHESS_COM_PGN, ["e4", "e5", "Nf3"]],
    [
      "an analyzed Lichess game with two comments on a move and a side variation",
      LICHESS_PGN,
      ["e4", "c5", "Nf3"],
    ],
    ["moves without any details", "1. e4 e5 2. Nf3", ["e4", "e5", "Nf3"]],
    [
      "a comment over two lines and a name with a brace",
      '[White "a{b"]\n\n1. e4 { first\n[%clk 0:03:00] } e5 *',
      ["e4", "e5"],
    ],
    ["Windows line endings", '[Event "x"]\r\n\r\n1. e4\r\ne5 *', ["e4", "e5"]],
    ["spaces copied from a web page", "\n 1.\u00a0e4\u00a0e5 ", ["e4", "e5"]],
  ])("reads %s", (_name, pgn, sans) => {
    expect(sansOf(pgn)).toEqual(sans);
  });

  it("gives the positions before and after each move", () => {
    const result = parsePgn("1. e4 e5");
    if (!result.ok) throw new Error(result.error);
    const [first, second] = result.value.moves;
    expect(first?.fenBefore).toBe(STARTING_FEN);
    expect(second?.fenBefore).toBe(first?.fenAfter);
    expect(second?.label).toBe("1... e5");
  });

  it.each([
    ["both names", CHESS_COM_PGN, { white: "first", black: "second" }],
    ["no names", LICHESS_PGN, { white: null, black: null }],
    [
      "one name and PGN's sign for an unknown one",
      '[White "Anna Smith"]\n[Black "?"]\n\n1. e4 *',
      { white: "Anna Smith", black: null },
    ],
  ])("reads the players from a game with %s", (_name, pgn, players) => {
    expect(parsePgn(pgn)).toMatchObject({ ok: true, value: { players } });
  });

  it.each([
    ["ordinary text", "hello there", "couldn't be read"],
    ["a link", "https://www.chess.com/game/live/123", "couldn't be read"],
    ["an illegal move", "1. e4 e5 2. Ke4", "couldn't be read"],
    ["two games", "1. e4 1-0\n\n1. d4 0-1", "couldn't be read"],
    ["nothing", "", "no moves"],
    ["a game without moves", '[Event "x"]\n\n*', "no moves"],
    [
      "a game from another position",
      '[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1"]\n\n1. e4 *',
      "normal starting position",
    ],
    [
      "another kind of chess",
      '[Variant "King of the Hill"]\n\n1. e4 *',
      "Only standard chess",
    ],
  ])("rejects %s", (_name, pgn, reason) => {
    expect(sansOf(pgn)).toContain(reason);
  });
});
