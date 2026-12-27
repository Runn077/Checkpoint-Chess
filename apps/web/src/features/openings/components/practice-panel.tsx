// Next.js: this file runs in the browser because it follows the game.
"use client";

import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { X } from "lucide-react";
import { usePractice } from "../hooks/use-practice";
import { stopPractice } from "../practice";
import { PracticeProgress } from "./practice-progress";

type PracticePanelProps = {
  /** Sends a question to the AI. */
  onAsk: (question: string) => void;
  canAsk: boolean;
};

/** Shows the opening being practiced. Without one it shows nothing. */
export function PracticePanel({ onAsk, canAsk }: PracticePanelProps) {
  const practice = usePractice();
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
      <PracticeProgress {...practice} onAsk={onAsk} canAsk={canAsk} />
    </section>
  );
}
