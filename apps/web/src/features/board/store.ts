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

export type GameMove = PlayedMove & {
  /** Whether Stockfish chose it, for either side. */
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
  /** Whether the AI holds its moves until the person resumes it. */
  isAiPaused: boolean;
  /** Goes up when the person starts a new game, but not when the AI does. */
  newGameCount: number;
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
   * move again at once. If it still would, this pauses the AI. Returns the moves,
   * oldest first.
   */
  undoMove: () => Result<GameMove[]>;
  /** Plays what was taken back last, up to a turn that isn't the AI's. */
  redoMove: () => Result<GameMove[]>;
  /** Chooses the side the AI plays, and resumes it if it was paused. */
  setAiSide: (aiSide: AiSide) => void;
  setIsAiPaused: (isAiPaused: boolean) => void;
  /** Clears the game but keeps the side the AI plays, paused or not. */
  resetBoard: () => void;
  /** Resets the board for the person, which also ends a running chat reply. */
  startNewGame: () => void;
};

/** The side the AI moves for right now, which is none while it is paused. */
export function activeAiSide({
  aiSide,
  isAiPaused,
}: Pick<GameStore, "aiSide" | "isAiPaused">): AiSide {
  return isAiPaused ? "none" : aiSide;
}

export const useGameStore = create<GameStore>((set, get) => ({
  fen: STARTING_FEN,
  moves: [],
  undoneMoves: [],
  aiSide: "none",
  isAiPaused: false,
  newGameCount: 0,
  playMove: (move, { isAiMove } = { isAiMove: false }) => {
    const { fen, moves } = get();
    const result = applyMove(fen, move);
    if (!result.ok) return result;

    const played = { ...result.value, isAiMove };
    set({ fen: played.fenAfter, moves: [...moves, played], undoneMoves: [] });
    return { ok: true, value: played };
  },
  undoMove: () => {
    const { moves, undoneMoves, isAiPaused } = get();
    const activeSide = activeAiSide(get());
    const personIndex = moves.findLastIndex(
      ({ fenBefore }) => !isAiTurn(fenBefore, activeSide),
    );
    const hasPersonTurn = personIndex !== -1;
    const takenBack = moves.slice(hasPersonTurn ? personIndex : -1);
    const [firstMove] = takenBack;
    if (!firstMove) return { ok: false, error: "There is no move to undo." };

    set({
      fen: firstMove.fenBefore,
      moves: moves.slice(0, -takenBack.length),
      undoneMoves: [...takenBack, ...undoneMoves],
      isAiPaused: isAiPaused || !hasPersonTurn,
    });
    return { ok: true, value: takenBack };
  },
  redoMove: () => {
    const { moves, undoneMoves } = get();
    const activeSide = activeAiSide(get());
    const personIndex = undoneMoves.findIndex(
      ({ fenAfter }) => !isAiTurn(fenAfter, activeSide),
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
  setAiSide: (aiSide) => set({ aiSide, isAiPaused: false }),
  setIsAiPaused: (isAiPaused) => set({ isAiPaused }),
  resetBoard: () => set({ fen: STARTING_FEN, moves: [], undoneMoves: [] }),
  startNewGame: () => {
    get().resetBoard();
    set(({ newGameCount }) => ({ newGameCount: newGameCount + 1 }));
  },
}));
