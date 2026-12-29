import { gameResult, type Move } from "@checkpoint-chess/chess-core";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "zustand";
import { chooseMove } from "@/features/engine";
import { ANSWER_DELAY_MS } from "../constants";
import {
  addMove,
  currentFen,
  redoTurn,
  startGame,
  undoTurn,
} from "../full-game";
import { createFullGameStore } from "../full-game-store";
import { isTurnOf, type Side } from "../sides";
import { bookStatus, type VariationBook } from "../variation-book";

/**
 * A game from the first move to the last. The opponent plays the variation's
 * moves while the game follows them, and then Stockfish's.
 */
export function useFullGame(book: VariationBook) {
  const [store] = useState(createFullGameStore);
  const { game, hasFailed, setGame, setHasFailed, takeStep } = useStore(store);
  const result = useMemo(() => game && gameResult(game.played), [game]);
  const isPersonsTurn =
    game !== null && !result && isTurnOf(game.side, game.played.length);
  const isOpponentsTurn = game !== null && !result && !isPersonsTurn;

  useEffect(() => {
    if (!game || !isOpponentsTurn || hasFailed) return;
    const status = bookStatus(book, game.played);
    if (status.kind === "following") {
      const { nextMove } = status;
      const timeout = setTimeout(
        () => setGame(addMove(game, nextMove)),
        ANSWER_DELAY_MS,
      );
      return () => clearTimeout(timeout);
    }

    const search = new AbortController();
    void chooseMove(currentFen(game), search.signal).then((choice) => {
      if (search.signal.aborted) return;
      const next = choice.ok ? addMove(game, choice.value) : null;
      if (next) {
        setGame(next);
        return;
      }
      console.error(choice.ok ? `${choice.value} is illegal.` : choice.error);
      setHasFailed(true);
    });
    return () => search.abort();
  }, [game, isOpponentsTurn, hasFailed, book, setGame, setHasFailed]);

  /** Returns whether the move is legal, so it stays. */
  function playMove(move: Move): boolean {
    const next = game && isPersonsTurn ? addMove(game, move) : null;
    if (next) setGame(next);
    return next !== null;
  }

  return {
    /** Null until the person starts one. */
    game,
    /** Null while the game goes on. */
    result,
    isPersonsTurn,
    /** Whether Stockfish couldn't choose a move. */
    hasFailed,
    retry: () => setHasFailed(false),
    playMove,
    canUndo: game !== null && undoTurn(game) !== game,
    canRedo: game !== null && redoTurn(game) !== game,
    /** Undoes or redoes, up to a turn of the person. */
    takeStep,
    start: (side: Side) => setGame(startGame(side)),
    /** Goes back to the choices for another game. */
    end: () => setGame(null),
  };
}
