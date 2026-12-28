// Next.js: this file runs in the browser because it follows the game.
"use client";

import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { X } from "lucide-react";
import { useGameStore } from "@/features/board";
import { useMetMistakes } from "../hooks/use-met-mistakes";
import { usePractice } from "../hooks/use-practice";
import { hasMistake } from "../met-mistakes";
import { stopPractice } from "../practice";
import { MistakeProgress } from "./mistake-progress";
import { MistakesError } from "./mistakes-error";
import { OpponentPicker } from "./opponent-picker";
import { PracticeProgress } from "./practice-progress";

type PracticePanelProps = {
  /** Sends a question to the AI. */
  onAsk: (question: string) => void;
  canAsk: boolean;
};

/** Shows the opening being practiced. Without one it shows nothing. */
export function PracticePanel({ onAsk, canAsk }: PracticePanelProps) {
  const practice = usePractice();
  const metMistakes = useMetMistakes();
  const isAfterMistake = useGameStore(({ moves }) =>
    hasMistake(metMistakes, moves),
  );
  if (!practice) return null;

  return (
    <section
      aria-label="Opening practice"
      className="flex flex-col gap-2 border-border border-b bg-card p-4 text-card-foreground text-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-medium text-heading">{practice.opening}</h2>
        <IconButton
          label="Stop practice"
          icon={<X className="size-4" />}
          onClick={stopPractice}
        />
      </div>
      <OpponentPicker />
      {practice.opponentPlay === "commonMistakes" && <MistakesError />}
      {isAfterMistake ? (
        <MistakeProgress metMistakes={metMistakes} />
      ) : (
        <PracticeProgress {...practice} onAsk={onAsk} canAsk={canAsk} />
      )}
    </section>
  );
}
