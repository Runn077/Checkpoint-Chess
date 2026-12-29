import {
  type OpeningGroup,
  type PlayedMove,
  playMoves,
  STARTING_FEN,
} from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { useMemo, useState } from "react";
import { MoveBoard, StepButtons, useShownGame } from "@/features/board";
import {
  EvaluationError,
  LineEvaluationBar,
  usePositionAnalysis,
} from "@/features/evaluation";
import type { MainLine } from "../find-main-line";
import { useFullGame } from "../hooks/use-full-game";
import type { Side } from "../sides";
import { bookStatus, createVariationBook } from "../variation-book";
import { AnalysisButton } from "./analysis-button";
import { ConfirmButton } from "./confirm-button";
import { FullGameSetup } from "./full-game-setup";
import { FullGameStatus } from "./full-game-status";
import { LessonFrame } from "./lesson-frame";
import { MoveError } from "./move-error";
import { PlayedLine } from "./played-line";

type FullGameProps = {
  line: MainLine;
  variation: OpeningGroup;
  /** The side the person plays unless they choose the other one. */
  side: Side;
  /** Takes a finished game to the analysis board, seen from a side. */
  onAnalyze: (moves: PlayedMove[], side: Side) => void;
};

/** A whole game against Stockfish that starts with the variation. */
export function FullGame({
  line,
  variation,
  side: usualSide,
  onAnalyze,
}: FullGameProps) {
  const [side, setSide] = useState(usualSide);
  // As text, because the line's list is a new one each time the line grows.
  // Another book would interrupt the opponent.
  const way = line.moves
    .slice(0, line.wayLength)
    .map(({ san }) => san)
    .join(" ");
  const wayMoves = useMemo(
    () => playMoves(STARTING_FEN, way === "" ? [] : way.split(" ")),
    [way],
  );
  const book = useMemo(
    () =>
      createVariationBook([
        wayMoves.map(({ san }) => san),
        ...variation.lines.map(({ moves }) => moves),
      ]),
    [wayMoves, variation],
  );
  const fullGame = useFullGame(book);
  const { game, result, isPersonsTurn } = fullGame;
  // Before the game, the board shows where the variation leads.
  const moves = game?.played ?? wayMoves;
  const fen = moves.at(-1)?.fenAfter ?? STARTING_FEN;
  usePositionAnalysis(fen);
  const shown = useShownGame(moves);
  const isWayKnown = wayMoves.length > 0;

  return (
    <LessonFrame
      board={
        <MoveBoard
          moves={moves}
          shown={shown}
          side={side}
          canMove={isPersonsTurn}
          onMove={fullGame.playMove}
          sideBar={<LineEvaluationBar moves={moves} side={side} />}
        />
      }
      controls={
        <>
          {!game && (
            <Button disabled={!isWayKnown} onClick={() => fullGame.start(side)}>
              Start game
            </Button>
          )}
          {game && (
            <StepButtons
              canUndo={fullGame.canUndo}
              canRedo={fullGame.canRedo}
              takeStep={fullGame.takeStep}
            />
          )}
          {game && !result && (
            <ConfirmButton
              label="New game"
              warning="This ends the game you are playing."
              cancelLabel="Keep playing"
              confirmLabel="End game"
              onConfirm={fullGame.end}
            />
          )}
          {game && result && (
            <>
              <Button onClick={fullGame.end}>New game</Button>
              <AnalysisButton
                onAnalyze={() => onAnalyze(game.played, game.side)}
              />
            </>
          )}
        </>
      }
    >
      {game ? (
        <FullGameStatus
          side={game.side}
          result={result}
          isPersonsTurn={isPersonsTurn}
          variationName={variation.name}
          way={wayMoves}
          status={bookStatus(book, game.played)}
        />
      ) : (
        <FullGameSetup side={side} onSideChange={setSide} />
      )}
      {!isWayKnown && (
        <p role="status" className="text-muted-foreground">
          Looking up the opening's moves
        </p>
      )}
      {fullGame.hasFailed && <MoveError onRetry={fullGame.retry} />}
      <EvaluationError fen={fen} />
      <PlayedLine moves={moves} />
    </LessonFrame>
  );
}
