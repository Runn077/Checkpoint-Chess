// Next.js: this file runs in the browser because it follows the game.
"use client";

import { useGameAccuracy } from "../hooks/use-game-accuracy";

const DESCRIPTION =
  "How close each side's moves came to Stockfish's, from 0 to 100%";

/** Says why the numbers don't cover the whole game. */
const STATUS_WORDS = {
  complete: null,
  analyzing: "Analyzing",
  failed: "Some moves missing",
};

/** Each side's accuracy on one line. Without any moves it shows nothing. */
export function AccuracySummary() {
  const accuracy = useGameAccuracy();
  if (!accuracy) return null;
  const { white, black, status } = accuracy;
  const isComplete = status === "complete";

  return (
    <section
      aria-label="Accuracy"
      title={DESCRIPTION}
      className="flex flex-wrap items-center gap-x-4 border-border border-b px-4 py-2 text-sm"
    >
      <h2 className="font-medium">Accuracy</h2>
      <dl className="flex gap-4">
        <SideAccuracy side="White" value={white} isFinal={isComplete} />
        <SideAccuracy side="Black" value={black} isFinal={isComplete} />
      </dl>
      {!isComplete && (
        <p className="ml-auto text-muted-foreground">{STATUS_WORDS[status]}</p>
      )}
    </section>
  );
}

type SideAccuracyProps = {
  side: string;
  value: number | null;
  /** Whether it covers every move so far. Otherwise it is dimmed. */
  isFinal: boolean;
};

function SideAccuracy({ side, value, isFinal }: SideAccuracyProps) {
  return (
    <div className="flex gap-1">
      <dt className="text-muted-foreground">{side}</dt>
      <dd
        className={`font-medium tabular-nums ${isFinal ? "" : "text-muted-foreground"}`}
      >
        {value === null ? "–" : `${Math.round(value)}%`}
      </dd>
    </div>
  );
}
