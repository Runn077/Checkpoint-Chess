// Next.js: this file runs in the browser because its buttons change the game.
"use client";

import { Button } from "@chess-chat/ui/components/button";
import { PopoverClose } from "@chess-chat/ui/components/popover";
import { useState } from "react";
import { useGameStore } from "../store";

/** Starts a new game after asking, because the old one can't be brought back. */
export function NewGameButton() {
  const hasGame = useGameStore(
    ({ moves, undoneMoves }) => moves.length + undoneMoves.length > 0,
  );
  const startNewGame = useGameStore((state) => state.startNewGame);
  const [wasAsked, setWasAsked] = useState(false);
  // The game can also be cleared from the chat, and then there is no question.
  const isAsking = hasGame && wasAsked;

  // The last button is the same one in both cases. That keeps the keyboard
  // focus, and makes a double click cancel instead of clearing the game.
  return (
    <div className="flex flex-col gap-2">
      {isAsking && (
        <>
          <p role="alert" className="text-sm">
            This clears the current game.
          </p>
          <PopoverClose asChild>
            <Button variant="destructive" onClick={startNewGame}>
              Start new game
            </Button>
          </PopoverClose>
        </>
      )}
      <Button
        variant="secondary"
        disabled={!hasGame}
        onClick={() => setWasAsked(!isAsking)}
      >
        {isAsking ? "Keep playing" : "New game"}
      </Button>
    </div>
  );
}
