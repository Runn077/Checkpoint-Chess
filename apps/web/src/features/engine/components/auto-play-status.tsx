// Next.js: this file runs in the browser because it follows the game.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { useFenToPlay } from "../auto-play";
import { useAutoPlayStore } from "../store";

/** Shows when Stockfish's move is slow or failed. Otherwise it shows nothing. */
export function AutoPlayStatus() {
  const fen = useFenToPlay();
  const { isSlow, failedFen } = useAutoPlayStore();

  if (fen !== null && fen === failedFen) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-center gap-2 text-sm"
      >
        <p className="text-destructive">Stockfish couldn't choose a move.</p>
        <Button
          variant="secondary"
          onClick={() => useAutoPlayStore.setState({ failedFen: null })}
        >
          Try again
        </Button>
      </div>
    );
  }
  if (!isSlow) return null;
  return (
    <p role="status" className="text-center text-muted-foreground text-sm">
      Waiting for Stockfish
    </p>
  );
}
