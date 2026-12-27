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
import { findLineWith, placeInLine, sharedLength } from "./lines";

export type GameMove = PlayedMove & {
  /** Whether Stockfish chose it, for either side. */
  isAiMove: boolean;
};

type GameStore = {
  /** The current position. */
  fen: string;
  /** The moves that led to it, oldest first. */
  moves: GameMove[];
  /** The moves that come after it in the same line, next one to redo first. */
  undoneMoves: GameMove[];
  /**
   * The whole opened game, which never changes. A different move starts a branch
   * beside it. Null in a game played here, where that replaces the later moves.
   */
  openedGame: GameMove[] | null;
  /**
   * The line with the person's own moves beside the opened game, from the first
   * move. It stays when the board goes back to the game. Null without one.
   */
  branch: GameMove[] | null;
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
   * notation. An illegal move changes nothing. The next move of the
   * opened game or its branch follows that line instead of starting a new one.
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
   * Goes to the position after this many moves of the line on the board, counting
   * the ones taken back, or of another line, such as the opened game. If the AI
   * would move there and replace the later moves, this pauses it until the person
   * goes elsewhere or plays a new move.
   */
  goToMove: (moveCount: number, line?: GameMove[]) => void;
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
  /**
   * Has different moves start a branch in any game, as in an opened one, and
   * pauses the AI so it doesn't answer them. Returns the whole game.
   */
  keepGame: () => GameMove[];
  /**
   * Goes to the end of a kept game without its branch, so that a game played
   * here can go on.
   */
  releaseGame: () => void;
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

/** Pauses the AI, unless it is already, until the next new game or release. */
function pauseForOpenedGame(
  game: Pick<
    GameStore,
    "aiSide" | "isAiPaused" | "isPausedByJump" | "isPausedByOpenedGame"
  >,
) {
  const { isAiPaused, isPausedByJump } = withoutJumpPause(game);
  const isNewPause = !isAiPaused && game.aiSide !== "none";
  return {
    isAiPaused: isAiPaused || isNewPause,
    isPausedByJump,
    isPausedByOpenedGame: game.isPausedByOpenedGame || isNewPause,
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  fen: STARTING_FEN,
  moves: [],
  undoneMoves: [],
  openedGame: null,
  branch: null,
  players: UNKNOWN_PLAYERS,
  aiSide: "none",
  isAiPaused: false,
  isPausedByJump: false,
  isPausedByOpenedGame: false,
  newGameCount: 0,
  playMove: (move, { isAiMove } = { isAiMove: false }) => {
    const { fen, moves, openedGame, branch } = get();
    const result = applyMove(fen, move);
    if (!result.ok) return result;

    const played = { ...result.value, isAiMove };
    const knownLine = findLineWith(get(), played);
    const line = knownLine ?? [...moves, played];
    const moveCount = moves.length + 1;
    set({
      fen: played.fenAfter,
      moves: line.slice(0, moveCount),
      undoneMoves: line.slice(moveCount),
      branch: openedGame && !knownLine ? line : branch,
      ...withoutJumpPause(get()),
    });
    return { ok: true, value: line[moves.length] ?? played };
  },
  undoMove: () => {
    const { moves, undoneMoves, openedGame, isAiPaused, isPausedByJump } =
      get();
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
      ...placeInLine(
        [...moves, ...undoneMoves],
        moves.length - takenBack.length,
        openedGame,
      ),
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
  goToMove: (moveCount, line) => {
    const { moves, undoneMoves, openedGame } = get();
    const targetLine = line ?? [...moves, ...undoneMoves];
    const isThere =
      moveCount === moves.length &&
      sharedLength(moves, targetLine) === moveCount;
    if (isThere) return;

    const place = placeInLine(targetLine, moveCount, openedGame);
    const position = {
      fen: place.moves.at(-1)?.fenAfter ?? STARTING_FEN,
      ...place,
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
      openedGame: null,
      branch: null,
      players: UNKNOWN_PLAYERS,
      ...withoutAutomaticPause(get()),
    }),
  startNewGame: () => {
    get().resetBoard();
    set(({ newGameCount }) => ({ newGameCount: newGameCount + 1 }));
  },
  openGame: ({ moves, players }) => {
    get().startNewGame();
    const openedGame = moves.map((move) => ({ ...move, isAiMove: false }));
    set({
      undoneMoves: openedGame,
      openedGame,
      players,
      ...pauseForOpenedGame(get()),
    });
  },
  keepGame: () => {
    const { moves, undoneMoves, openedGame } = get();
    const game = openedGame ?? [...moves, ...undoneMoves];
    set({ openedGame: game, ...pauseForOpenedGame(get()) });
    return game;
  },
  releaseGame: () => {
    const { openedGame, goToMove } = get();
    if (!openedGame) return;
    goToMove(openedGame.length, openedGame);
    set({
      openedGame: null,
      branch: null,
      ...withoutAutomaticPause(get()),
    });
  },
}));
