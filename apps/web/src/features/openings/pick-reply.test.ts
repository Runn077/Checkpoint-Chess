import {
  applyMove,
  positionKey,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { describe, expect, it } from "vitest";
import type { PopularReply } from "@/features/common-mistakes";
import { pickReply } from "./pick-reply";

const ALMOST_ONE = 0.999;

function reply(san: string, share: number, isMistake = false): PopularReply {
  const move = applyMove(STARTING_FEN, san);
  if (!move.ok) throw new Error(move.error);
  const rating = isMistake ? "mistake" : "good";
  return { move: move.value, share, rating, isMistake };
}

const E4 = reply("e4", 0.5);
const D4 = reply("d4", 0.2);
const F3 = reply("f3", 0.15, true);
const G4 = reply("g4", 0.1, true);
const KNOWN_MOVES = [{ san: "e4", label: "1. e4" }];

function met(...replies: PopularReply[]) {
  return new Map(
    replies.map(({ move, share }) => [positionKey(move.fenAfter), share]),
  );
}

describe("pickReply", () => {
  it("starts with the most played mistake the person hasn't met", () => {
    const options = { knownMoves: KNOWN_MOVES, chance: 0 };
    const replies = [E4, D4, F3, G4];
    expect(pickReply(replies, { ...options, metMistakes: met() })).toBe(F3);
    expect(pickReply(replies, { ...options, metMistakes: met(F3) })).toBe(G4);
  });

  it("then mixes the opening's moves with the mistakes", () => {
    const options = { knownMoves: KNOWN_MOVES, metMistakes: met(F3) };
    expect(pickReply([E4, D4, F3], { ...options, chance: 0 })).toBe(E4);
    expect(pickReply([E4, D4, F3], { ...options, chance: ALMOST_ONE })).toBe(
      F3,
    );
  });

  it("leaves good moves outside the opening to Stockfish", () => {
    const options = { knownMoves: [], metMistakes: met(), chance: 0 };
    expect(pickReply([E4, D4], options)).toBeNull();
    expect(pickReply([], options)).toBeNull();
  });
});
