import { showBestMove } from "@/features/best-move";
import { useBoardViewStore, useGameStore } from "@/features/board";
import { stopPractice } from "@/features/openings";
import type { Side } from "./find-mistakes";
import { type Retry, useRetryStore } from "./store";

/** Goes back to a side's first mistake, with the board turned to that side. */
export function startRetry(side: Side, mistakes: number[]) {
  stopRetry();
  // The person now looks for good moves, not for the opening's.
  stopPractice();
  const isPlayedHere = useGameStore.getState().openedGame === null;
  const game = useGameStore.getState().keepGame();
  useBoardViewStore.getState().showFrom(side);
  goToMistake({ game, side, mistakes, current: 0, isPlayedHere });
}

/** Goes on to the next mistake. After the last one, the retry ends. */
export function nextMistake() {
  const retry = currentRetry();
  if (!retry) return;
  const current = retry.current + 1;
  if (current < retry.mistakes.length) goToMistake({ ...retry, current });
  else stopRetry();
}

/** Takes the board back to the mistake for another try. */
export function tryAgain() {
  const retry = currentRetry();
  if (retry) goToMistake(retry);
}

/** Takes the board back to the mistake and points out the best move. */
export function showAnswer() {
  tryAgain();
  showBestMove();
}

export function stopRetry() {
  const retry = currentRetry();
  useRetryStore.setState({ retry: null });
  if (retry?.isPlayedHere) useGameStore.getState().releaseGame();
}

function goToMistake(retry: Retry) {
  useRetryStore.setState({ retry });
  const mistake = retry.mistakes[retry.current];
  if (mistake === undefined) return;
  useGameStore.getState().goToMove(mistake, retry.game);
}

/** The retry, unless the board has another game by now. */
function currentRetry(): Retry | null {
  const { retry } = useRetryStore.getState();
  const { openedGame } = useGameStore.getState();
  return retry?.game === openedGame ? retry : null;
}
