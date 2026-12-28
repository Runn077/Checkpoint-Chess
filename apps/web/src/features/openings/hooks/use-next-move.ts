// Next.js: this file runs in the browser because it follows the game.
"use client";

import { isAiTurn, type KnownMove } from "@checkpoint-chess/chess-core";
import { useEffect, useState } from "react";
import { type GameMove, useGameStore } from "@/features/board";
import { chooseReply } from "../choose-reply";
import { usePracticeStore } from "../store";
import { useHintMove } from "./use-hint-move";
import { usePractice } from "./use-practice";

type NextMove = {
  /** Whether the opponent's move is still being chosen. */
  isChoosing: boolean;
  /** The move that practice plays next, or null where Stockfish chooses. */
  move: string | null;
};

type ChosenReply = {
  /** The game's moves at that time. The board store makes a new list on every change. */
  after: GameMove[];
  move: string | null;
};

const NO_KNOWN_MOVES: KnownMove[] = [];

/** What comes next in practice, for either side. */
export function useNextMove(): NextMove {
  const progress = usePractice()?.progress;
  const hint = useHintMove();
  const moves = useGameStore((state) => state.moves);
  const fen = useGameStore((state) => state.fen);
  const isOpponentTurn = useGameStore((game) =>
    isAiTurn(game.fen, game.aiSide),
  );
  const makesMistakes = usePracticeStore(
    ({ book, opponentPlay }) =>
      book !== null && opponentPlay === "commonMistakes",
  );
  const [chosen, setChosen] = useState<ChosenReply | null>(null);

  const isChosenHere = makesMistakes && isOpponentTurn;
  const knownMoves =
    progress?.status === "following" ? progress.knownMoves : NO_KNOWN_MOVES;

  useEffect(() => {
    if (!isChosenHere) return;
    const search = new AbortController();
    void chooseReply(fen, knownMoves, search.signal).then((move) => {
      if (!search.signal.aborted) setChosen({ after: moves, move });
    });
    return () => search.abort();
  }, [isChosenHere, fen, moves, knownMoves]);

  if (!isChosenHere) return { isChoosing: false, move: hint?.san ?? null };
  return chosen?.after === moves
    ? { isChoosing: false, move: chosen.move }
    : { isChoosing: true, move: null };
}
