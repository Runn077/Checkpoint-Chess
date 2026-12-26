import { moveTraits } from "@checkpoint-chess/chess-core";
import type { Candidate } from "./move-picker";
import type { StylePreferences } from "./styles";

/**
 * A lead, in hundredths of a pawn, that decides the game. From there a style
 * would only delay the end, such as by giving check after check.
 */
const DECIDING_LEAD = 500;

/** The most that a swap changes the score, in hundredths of a pawn. */
const SIMILAR_SCORE = 80;

type StyledChoice = {
  /** The move that fits the strength. */
  picked: string;
  /** The moves to choose from, with their scores. */
  candidates: Candidate[];
  preferences: StylePreferences;
};

/**
 * Swaps the picked move for one that suits the style better, if there is one
 * about as good. A much better move doesn't count either, so that a style changes
 * the strength as little as possible.
 */
export function styleMove(
  fen: string,
  { picked, candidates, preferences }: StyledChoice,
): string {
  const pickedScore = candidates.find(({ move }) => move === picked)?.score;
  if (pickedScore === undefined || Math.abs(pickedScore) >= DECIDING_LEAD) {
    return picked;
  }

  let styled = { move: picked, appeal: appealOf(fen, picked, preferences) };
  for (const { move, score } of candidates) {
    const difference = Math.abs(score - pickedScore);
    if (difference > SIMILAR_SCORE) continue;
    const appeal = appealOf(fen, move, preferences) - difference;
    if (appeal > styled.appeal) styled = { move, appeal };
  }
  return styled.move;
}

/** How well a move suits a style, in hundredths of a pawn. */
function appealOf(
  fen: string,
  move: string,
  preferences: StylePreferences,
): number {
  const traits = moveTraits(fen, move);
  return (Object.keys(traits) as (keyof typeof traits)[]).reduce(
    (sum, trait) => sum + traits[trait] * (preferences[trait] ?? 0),
    0,
  );
}
