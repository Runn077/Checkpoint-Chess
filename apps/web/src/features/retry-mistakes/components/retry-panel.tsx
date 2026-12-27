// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { X } from "lucide-react";
import { useBestMove } from "@/features/best-move";
import { useSideNames } from "@/features/board";
import { RatingLabel } from "@/features/ratings";
import { useRetry } from "../hooks/use-retry";
import { verdictOn } from "../read-attempt";
import { nextMistake, showAnswer, stopRetry, tryAgain } from "../retry";
import { RetryStatus } from "./retry-status";

/** Asks for a better move than the mistake. Without a retry it shows nothing. */
export function RetryPanel() {
  const position = useRetry();
  const names = useSideNames();
  const { isShown: isAnswerShown } = useBestMove();
  if (!position) return null;

  const { retry, mistake, attempt, mistakeRating, triedRating } = position;
  const { side, current, mistakes } = retry;
  const isOpen = attempt.kind === "open";
  const verdict = attempt.kind === "tried" ? verdictOn(triedRating) : null;
  const isSolved = verdict === "right";
  const canTryAgain = !isOpen && !isSolved && verdict !== "checking";
  const isLast = current === mistakes.length - 1;

  return (
    <section
      aria-label="Retry mistakes"
      className="flex shrink-0 flex-col gap-2 border-border border-b p-4 text-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-medium">
          Mistake {current + 1} of {mistakes.length}
        </h2>
        <IconButton
          label="Stop retrying"
          icon={<X className="size-4" />}
          onClick={stopRetry}
        />
      </div>
      <p className="text-muted-foreground">
        {names[side]} played{" "}
        <span className="font-mono text-foreground">{mistake.label}</span>
        <RatingLabel rating={mistakeRating} />
      </p>
      <RetryStatus side={side} attempt={attempt} triedRating={triedRating} />
      <div className="flex flex-wrap gap-2">
        {canTryAgain && <Button onClick={tryAgain}>Try again</Button>}
        {!isSolved && !(isOpen && isAnswerShown) && (
          <Button variant="secondary" onClick={showAnswer}>
            Show best move
          </Button>
        )}
        <Button
          variant={isSolved ? "default" : "secondary"}
          onClick={nextMistake}
        >
          {isLast ? "Finish" : isSolved ? "Next mistake" : "Skip"}
        </Button>
      </div>
    </section>
  );
}
