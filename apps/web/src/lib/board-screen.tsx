import { AccuracySummary } from "@/features/accuracy";
import { BestMoveButton } from "@/features/best-move";
import { FlipBoardButton, NewGameButton, SidePicker } from "@/features/board";
import { EloSummary } from "@/features/elo-estimate";
import {
  AutoPlayStatus,
  EngineControls,
  StrengthPicker,
  StylePicker,
} from "@/features/engine";
import { EvaluationBar, EvaluationError } from "@/features/evaluation";
import { MoveHistory } from "@/features/history";
import { OpeningTree } from "@/features/opening-tree";
import { OpeningName } from "@/features/openings";
import { OptionsMenu } from "@/features/options";
import { RatingError } from "@/features/ratings";
import { GameBoard } from "./game-board";
import { ImportGame } from "./import-game";
import { Navbar } from "./navbar";
import { SidePanel } from "./side-panel";

/** The board with its controls, and the side panel. */
export function BoardScreen() {
  return (
    <div className="flex h-dvh flex-col">
      <Navbar />
      <h1 className="sr-only">Checkpoint Chess</h1>
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="max-h-3/5 w-full p-4 lg:max-h-none lg:w-auto lg:min-w-0 lg:flex-1">
          <GameBoard
            sideBar={<EvaluationBar />}
            extraControls={
              <>
                <EngineControls />
                <BestMoveButton />
                <ImportGame />
                <OptionsMenu>
                  <SidePicker />
                  <StrengthPicker />
                  <StylePicker />
                  <FlipBoardButton />
                  <NewGameButton />
                </OptionsMenu>
              </>
            }
            gameInfo={
              <>
                <EvaluationError />
                <OpeningName />
              </>
            }
            status={<AutoPlayStatus />}
          />
        </div>
        <div className="min-h-0 flex-1 border-border border-t lg:w-100 lg:flex-none lg:border-t-0 lg:border-l 2xl:w-120">
          <SidePanel
            analysis={
              <>
                <RatingError />
                <AccuracySummary />
                <EloSummary />
                <MoveHistory />
                <OpeningTree />
              </>
            }
          />
        </div>
      </main>
    </div>
  );
}
