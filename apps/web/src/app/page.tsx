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
import { FindPlayerGame } from "@/lib/find-player-game";
import { GameBoard } from "@/lib/game-board";
import { ImportGame } from "@/lib/import-game";
import { SidePanel } from "@/lib/side-panel";

// Next.js: app/page.tsx is the "/" route. It renders on the server by default.
export default function HomePage() {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-border border-b px-4 py-1">
        <h1 className="shrink-0 font-semibold text-sm">Chess Chat</h1>
        <div className="w-full max-w-80">
          <FindPlayerGame />
        </div>
      </header>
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
