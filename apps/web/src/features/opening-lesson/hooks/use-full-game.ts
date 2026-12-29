import {
  applyMove,
  gameResult,
  type Move,
  type PlayedMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { useEffect, useMemo, useState } from "react";
import { chooseMove } from "@/features/engine";
import { ANSWER_DELAY_MS } from "../constants";
import { isTurnOf, type Side } from "../sides";
import { bookStatus, type VariationBook } from "../variation-book";

type FullGame = {
  /** The side the person plays. */
  side: Side;
  played: PlayedMove[];
};

function withMove(game: FullGame, move: Move | string): FullGame | null {
  const fen = game.played.at(-1)?.fenAfter ?? STARTING_FEN;
  const next = applyMove(fen, move);
  return next.ok ? { ...game, played: [...game.played, next.value] } : null;
}

/**
 * A game from the first move to the last. The opponent plays the variation's
 * moves while the game follows them, and then Stockfish's.
 */
export function useFullGame(book: VariationBook) {
  const [game, setGame] = useState<FullGame | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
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
        () => setGame(withMove(game, nextMove)),
        ANSWER_DELAY_MS,
      );
      return () => clearTimeout(timeout);
    }

    const search = new AbortController();
    const fen = game.played.at(-1)?.fenAfter ?? STARTING_FEN;
    void chooseMove(fen, search.signal).then((choice) => {
      if (search.signal.aborted) return;
      const next = choice.ok ? withMove(game, choice.value) : null;
      if (next) {
        setGame(next);
        return;
      }
      console.error(choice.ok ? `${choice.value} is illegal.` : choice.error);
      setHasFailed(true);
    });
    return () => search.abort();
  }, [game, isOpponentsTurn, hasFailed, book]);

  /** Returns whether the move is legal, so it stays. */
  function playMove(move: Move): boolean {
    const next = game && isPersonsTurn ? withMove(game, move) : null;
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
    start: (side: Side) => setGame({ side, played: [] }),
    /** Goes back to the choices for another game. */
    end: () => {
      setGame(null);
      setHasFailed(false);
    },
  };
}
