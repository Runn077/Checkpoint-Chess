import {
  type AiSide,
  applyMove,
  isAiTurn,
  type Move,
  type PlayedMove,
  type Result,
  STARTING_FEN,
} from "@chess-chat/chess-core";
import { create } from "zustand";

type GameMove = PlayedMove & {
  /** Whether Stockfish chose it for the AI. */
  isAiMove: boolean;
};

type GameStore = {
  /** The current position. */
  fen: string;
  /** The moves that led to it, oldest first. */
  moves: GameMove[];
  /** The moves taken back since the last new move, next one to redo first. */
  undoneMoves: GameMove[];
  /** The side the AI plays by itself. */
  aiSide: AiSide;
  /**
   * Plays a move for the side to move, given as squares or in standard
   * notation. An illegal move changes nothing.
   */
  playMove: (
    move: Move | string,
    options?: { isAiMove: boolean },
  ) => Result<GameMove>;
  /**
   * Takes back the last move, and the one before it if the AI would otherwise
   * move again at once. If it still would, the AI stops playing. Returns the
   * moves, oldest first.
   */
  undoMove: () => Result<GameMove[]>;
  /** Plays what was taken back last, up to a turn that isn't the AI's. */
  redoMove: () => Result<GameMove[]>;
  setAiSide: (aiSide: AiSide) => void;
  /** Clears the game but keeps the side the AI plays. */
  resetBoard: () => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  fen: STARTING_FEN,
  moves: [],
  undoneMoves: [],
  aiSide: "none",
  playMove: (move, { isAiMove } = { isAiMove: false }) => {
    const { fen, moves } = get();
    const result = applyMove(fen, move);
    if (!result.ok) return result;

    const played = { ...result.value, isAiMove };
    set({ fen: played.fenAfter, moves: [...moves, played], undoneMoves: [] });
    return { ok: true, value: played };
  },
  undoMove: () => {
    const { moves, undoneMoves, aiSide } = get();
    const personIndex = moves.findLastIndex(
      ({ fenBefore }) => !isAiTurn(fenBefore, aiSide),
    );
    const hasPersonTurn = personIndex !== -1;
    const takenBack = moves.slice(hasPersonTurn ? personIndex : -1);
    const [firstMove] = takenBack;
    if (!firstMove) return { ok: false, error: "There is no move to undo." };

    set({
      fen: firstMove.fenBefore,
      moves: moves.slice(0, -takenBack.length),
      undoneMoves: [...takenBack, ...undoneMoves],
      aiSide: hasPersonTurn ? aiSide : "none",
    });
    return { ok: true, value: takenBack };
  },
  redoMove: () => {
    const { moves, undoneMoves, aiSide } = get();
    const personIndex = undoneMoves.findIndex(
      ({ fenAfter }) => !isAiTurn(fenAfter, aiSide),
    );
    const count = Math.max(personIndex, 0) + 1;
    const replayed = undoneMoves.slice(0, count);
    const lastMove = replayed.at(-1);
    if (!lastMove) return { ok: false, error: "There is no move to redo." };

    set({
      fen: lastMove.fenAfter,
      moves: [...moves, ...replayed],
      undoneMoves: undoneMoves.slice(count),
    });
    return { ok: true, value: replayed };
  },
  setAiSide: (aiSide) => set({ aiSide }),
  resetBoard: () => set({ fen: STARTING_FEN, moves: [], undoneMoves: [] }),
}));
