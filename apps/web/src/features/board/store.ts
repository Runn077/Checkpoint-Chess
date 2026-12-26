import {
  type AiSide,
  applyMove,
  type FinishedGame,
  isAiTurn,
  type Move,
  type PlayedMove,
  type PlayerNames,
  type Result,
  STARTING_FEN,
  UNKNOWN_PLAYERS,
} from "@checkpoint-chess/chess-core";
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
  /** Who played an opened game. Unknown in a game played here. */
  players: PlayerNames;
  /** The side the AI plays by itself. */
  aiSide: AiSide;
  /** Whether the AI holds its moves until the person resumes it. */
  isAiPaused: boolean;
  /**
   * Whether that pause came from going back to a move, not from the person. It
   * keeps the AI from replacing the later moves, and ends by itself.
   */
  isPausedByJump: boolean;
  /**
   * Whether that pause came from opening a finished game. It lets the person
   * step through the game and try moves, and ends with the next new game.
   */
  isPausedByOpenedGame: boolean;
  /**
   * Goes up when the person starts a new game or opens another one, but not
   * when the AI does.
   */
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
  /**
   * Goes to the position after this many moves of the game, counting the ones
   * taken back. If the AI would move there and replace the later moves, this
   * pauses it until the person goes elsewhere or plays a new move.
   */
  goToMove: (moveCount: number) => void;
  /** Chooses the side the AI plays, and resumes it if it was paused. */
  setAiSide: (aiSide: AiSide) => void;
  setIsAiPaused: (isAiPaused: boolean) => void;
  /** Clears the game but keeps the side the AI plays, paused or not. */
  resetBoard: () => void;
  /** Resets the board for the person, which also ends a running chat reply. */
  startNewGame: () => void;
  /**
   * Replaces the game with one played elsewhere. It opens before the first move, with the moves to redo,
   * and pauses the AI. Like a new game, it ends a running chat reply.
   */
  openGame: (game: FinishedGame) => void;
};

/** The side the AI moves for right now, which is none while it is paused. */
export function activeAiSide({
  aiSide,
  isAiPaused,
}: Pick<GameStore, "aiSide" | "isAiPaused">): AiSide {
  return isAiPaused ? "none" : aiSide;
}

/** Ends a pause that only protected the later moves, but not the person's. */
function withoutJumpPause({
  isAiPaused,
  isPausedByJump,
}: Pick<GameStore, "isAiPaused" | "isPausedByJump">) {
  return { isAiPaused: isAiPaused && !isPausedByJump, isPausedByJump: false };
}

/** Ends every pause that the person didn't choose. */
function withoutAutomaticPause(
  game: Pick<
    GameStore,
    "isAiPaused" | "isPausedByJump" | "isPausedByOpenedGame"
  >,
) {
  const { isAiPaused, isPausedByJump } = withoutJumpPause(game);
  return {
    isAiPaused: isAiPaused && !game.isPausedByOpenedGame,
    isPausedByJump,
    isPausedByOpenedGame: false,
  };
}

/** Pauses the AI if it would move in this position and replace later moves. */
function protectLaterMoves(
  game: Pick<GameStore, "aiSide" | "isAiPaused" | "isPausedByJump">,
  { fen, undoneMoves }: Pick<GameStore, "fen" | "undoneMoves">,
) {
  const { isAiPaused } = withoutJumpPause(game);
  const activeSide = activeAiSide({ aiSide: game.aiSide, isAiPaused });
  const isPausedByJump = undoneMoves.length > 0 && isAiTurn(fen, activeSide);
  return { isAiPaused: isAiPaused || isPausedByJump, isPausedByJump };
}

export const useGameStore = create<GameStore>((set, get) => ({
  fen: STARTING_FEN,
  moves: [],
  undoneMoves: [],
  players: UNKNOWN_PLAYERS,
  aiSide: "none",
  isAiPaused: false,
  isPausedByJump: false,
  isPausedByOpenedGame: false,
  newGameCount: 0,
  playMove: (move, { isAiMove } = { isAiMove: false }) => {
    const { fen, moves, players } = get();
    const result = applyMove(fen, move);
    if (!result.ok) return result;

    const played = { ...result.value, isAiMove };
    set({
      fen: played.fenAfter,
      moves: [...moves, played],
      undoneMoves: [],
      // A new first move leaves nothing of the game those people played.
      players: moves.length === 0 ? UNKNOWN_PLAYERS : players,
      ...withoutJumpPause(get()),
    });
    return { ok: true, value: played };
  },
  undoMove: () => {
    const { moves, undoneMoves, isAiPaused, isPausedByJump } = get();
    const activeSide = activeAiSide(get());
    const personIndex = moves.findLastIndex(
      ({ fenBefore }) => !isAiTurn(fenBefore, activeSide),
    );
    const hasPersonTurn = personIndex !== -1;
    const takenBack = moves.slice(hasPersonTurn ? personIndex : -1);
    const [firstMove] = takenBack;
    if (!firstMove) return { ok: false, error: "There is no move to undo." };

    const position = {
      fen: firstMove.fenBefore,
      moves: moves.slice(0, -takenBack.length),
      undoneMoves: [...takenBack, ...undoneMoves],
    };
    set({
      ...position,
      ...(isPausedByJump
        ? protectLaterMoves(get(), position)
        : { isAiPaused: isAiPaused || !hasPersonTurn }),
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

    const position = {
      fen: lastMove.fenAfter,
      moves: [...moves, ...replayed],
      undoneMoves: undoneMoves.slice(count),
    };
    set({ ...position, ...protectLaterMoves(get(), position) });
    return { ok: true, value: replayed };
  },
  goToMove: (moveCount) => {
    const { moves, undoneMoves } = get();
    if (moveCount === moves.length) return;

    const allMoves = [...moves, ...undoneMoves];
    const movesBefore = allMoves.slice(0, moveCount);
    const position = {
      fen: movesBefore.at(-1)?.fenAfter ?? STARTING_FEN,
      moves: movesBefore,
      undoneMoves: allMoves.slice(moveCount),
    };
    set({ ...position, ...protectLaterMoves(get(), position) });
  },
  setAiSide: (aiSide) =>
    set({
      aiSide,
      isAiPaused: false,
      isPausedByJump: false,
      isPausedByOpenedGame: false,
    }),
  setIsAiPaused: (isAiPaused) =>
    set({ isAiPaused, isPausedByJump: false, isPausedByOpenedGame: false }),
  resetBoard: () =>
    set({
      fen: STARTING_FEN,
      moves: [],
      undoneMoves: [],
      players: UNKNOWN_PLAYERS,
      ...withoutAutomaticPause(get()),
    }),
  startNewGame: () => {
    get().resetBoard();
    set(({ newGameCount }) => ({ newGameCount: newGameCount + 1 }));
  },
  openGame: ({ moves, players }) => {
    get().startNewGame();
    const { aiSide, isAiPaused } = get();
    const isPausedByOpenedGame = !isAiPaused && aiSide !== "none";
    set({
      undoneMoves: moves.map((move) => ({ ...move, isAiMove: false })),
      players,
      isAiPaused: isAiPaused || isPausedByOpenedGame,
      isPausedByOpenedGame,
    });
  },
}));
