import { finalEvaluation, type Move } from "@checkpoint-chess/chess-core";
import { useEffect, useMemo, useState } from "react";
import { ANSWER_DELAY_MS } from "../constants";
import type { CommonMistake } from "../find-mistakes";
import { judgeMove } from "../judge-move";
import { playNext, toggleHint } from "../lesson-progress";
import {
  checkMove,
  moveToPunish,
  opponentMove,
  type Punishment,
  settleMove,
  startPunishment,
} from "../punishment";
import type { Side } from "../sides";
import { usePositionAnalysis } from "./use-position-analysis";

/** Plays a mistake for the opponent and has the person punish it. */
export function usePunishment(side: Side) {
  const [punishment, setPunishment] = useState<Punishment | null>(null);
  const played = punishment?.played;
  const checkedMove = punishment?.checking?.move;
  const moves = useMemo(
    () => (played && checkedMove ? [...played, checkedMove] : played),
    [played, checkedMove],
  );
  const fen = moves?.at(-1)?.fenAfter ?? null;
  const result = useMemo(() => (fen ? finalEvaluation(fen) : null), [fen]);
  const { analysis, hasFailed, retry } = usePositionAnalysis(
    result ? null : fen,
  );
  const moveToFind = punishment && moveToPunish(punishment, analysis, side);

  useEffect(() => {
    const answer = punishment && opponentMove(punishment, analysis, side);
    if (!answer) return;
    const timeout = setTimeout(
      () => setPunishment(playNext(punishment, answer)),
      ANSWER_DELAY_MS,
    );
    return () => clearTimeout(timeout);
  }, [punishment, analysis, side]);

  useEffect(() => {
    const after = result ?? analysis?.evaluation;
    if (!punishment?.checking || !after) return;
    const check = new AbortController();
    const { signal } = check;
    void judgeMove({ ...punishment.checking, after }, signal).then(
      (verdict) => {
        if (signal.aborted) return;
        setPunishment(settleMove(punishment, verdict, side));
      },
    );
    return () => check.abort();
  }, [punishment, result, analysis, side]);

  /** Returns whether the move is legal, so it stays while it is checked. */
  function playMove(move: Move): boolean {
    if (!punishment || !moveToFind || !analysis) return false;
    const after = checkMove(punishment, analysis, move);
    setPunishment(after);
    return after !== punishment;
  }

  return {
    /** Null until the person chooses a mistake. */
    punishment,
    /** The moves on the board, with the one that is being checked. */
    moves,
    /** The best move, or null while the person can't move. */
    moveToFind,
    hasFailed,
    retry,
    playMove,
    start: (mistake: CommonMistake) => setPunishment(startPunishment(mistake)),
    toggleHint: () =>
      setPunishment((current) => current && toggleHint(current)),
  };
}
