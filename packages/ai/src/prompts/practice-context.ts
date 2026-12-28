import type { BookProgress, KnownMove } from "@checkpoint-chess/chess-core";
import type { OpponentPlay, PracticeState } from "../practice-state";

const OPPONENT_PLAY_WORDS: Record<OpponentPlay, string> = {
  mainLine: "the main line",
  commonMistakes:
    "common mistakes where there are any, on purpose, for the user to punish",
};

/** Describes the opening practice to the AI. */
export function practiceContext({
  opening,
  opponentPlay,
  progress,
}: PracticeState): string {
  return `Opening practice: ${opening}
Your side plays: ${OPPONENT_PLAY_WORDS[opponentPlay]}
${describeProgress(progress)}`;
}

function describeProgress(progress: BookProgress): string {
  switch (progress.status) {
    case "following":
      return `Known moves now: ${listMoves(progress.knownMoves)}`;
    case "left":
      return `The game left the known moves with ${progress.playedLabel}. Known moves there instead: ${listMoves(progress.knownMoves)}`;
    case "finished":
      return "The known moves have run out.";
  }
}

function listMoves(moves: KnownMove[]): string {
  return moves.map(({ label }) => label).join(", ");
}
