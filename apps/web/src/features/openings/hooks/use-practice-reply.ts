// Next.js: this file runs in the browser because it follows the game.
"use client";

import { usePractice } from "./use-practice";

/** What the AI's side does during practice, in the form useAutoPlay takes. */
export function usePracticeReply() {
  const progress = usePractice()?.progress;
  const isFollowing = progress?.status === "following";
  return {
    knownMove: isFollowing ? (progress.knownMoves[0]?.san ?? null) : null,
    isWaitingForPerson: progress !== undefined && !isFollowing,
  };
}
