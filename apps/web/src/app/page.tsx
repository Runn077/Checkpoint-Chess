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
import { GameBoard } from "@/lib/game-board";
import { ImportGame } from "@/lib/import-game";
import { SidePanel } from "@/lib/side-panel";

// Next.js: app/page.tsx is the "/" route. It renders on the server by default.
export default function HomePage() {
  return (
    <main className="flex h-dvh flex-col lg:flex-row">
      <h1 className="sr-only">Chess Chat</h1>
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
  );
}
