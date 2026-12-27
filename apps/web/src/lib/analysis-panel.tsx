// Next.js: this file runs in the browser because Stockfish moves by itself here.
"use client";

import type { ReactNode } from "react";
import { useAutoPlay } from "@/features/engine";
import { AnalysisArea } from "./analysis-area";

/**
 * The side panel when the LLM is turned off: the analysis without the chat.
 * Opening practice starts from the chat, so it is left out too.
 */
export function AnalysisPanel({ analysis }: { analysis: ReactNode }) {
  useAutoPlay({ isOnHold: false, knownMove: null, isWaitingForPerson: false });

  return (
    <section
      aria-label="Analysis"
      className="size-full bg-card text-card-foreground"
    >
      <AnalysisArea>{analysis}</AnalysisArea>
    </section>
  );
}
