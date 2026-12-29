import {
  applyMove,
  type Move,
  type PlayedMove,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { isTurnOf, type Side } from "./sides";

/** A whole game against Stockfish. */
export type FullGame = {
  /** The side the person plays. */
  side: Side;
  /** The moves on the board. A new list only when they change. */
  played: PlayedMove[];
  /** The moves that were taken back, next one to redo first. */
  undone: PlayedMove[];
};

export function startGame(side: Side): FullGame {
  return { side, played: [], undone: [] };
}

export function currentFen({ played }: Pick<FullGame, "played">): string {
  return played.at(-1)?.fenAfter ?? STARTING_FEN;
}

/** Plays a move, which replaces the ones taken back. Null if it is illegal. */
export function addMove(game: FullGame, move: Move | string): FullGame | null {
  const next = applyMove(currentFen(game), move);
  return next.ok
    ? { ...game, played: [...game.played, next.value], undone: [] }
    : null;
}

/**
 * Goes back to the person's last turn, so it also takes back the opponent's
 * answer. The same game if there is no such turn.
 */
export function undoTurn(game: FullGame): FullGame {
  const { side, played, undone } = game;
  const index = played.findLastIndex((_, count) => isTurnOf(side, count));
  if (index === -1) return game;
  return {
    ...game,
    played: played.slice(0, index),
    undone: [...played.slice(index), ...undone],
  };
}

/** Goes on to the person's next turn, or as far as there are moves. */
export function redoTurn(game: FullGame): FullGame {
  const { side, played, undone } = game;
  if (undone.length === 0) return game;
  const index = undone.findIndex((_, count) =>
    isTurnOf(side, played.length + count + 1),
  );
  const count = index === -1 ? undone.length : index + 1;
  return {
    ...game,
    played: [...played, ...undone.slice(0, count)],
    undone: undone.slice(count),
  };
}
