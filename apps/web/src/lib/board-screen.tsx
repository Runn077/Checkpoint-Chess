import { IS_LLM_ENABLED } from "@checkpoint-chess/ai/llm-switch";
import { AccuracySummary, SideHeader } from "@/features/accuracy";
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
import { GameGraph } from "@/features/game-graph";
import { MoveHistory } from "@/features/history";
import { OpeningTree } from "@/features/opening-tree";
import { OpeningName } from "@/features/openings";
import { OptionsMenu } from "@/features/options";
import { RatingSummary } from "@/features/rating-summary";
import { RatingError } from "@/features/ratings";
import { RetryMistakes, RetryPanel } from "@/features/retry-mistakes";
import { TopMoves } from "@/features/top-moves";
import { AnalysisPanel } from "./analysis-panel";
import { GameBoard } from "./game-board";
import { ImportGame } from "./import-game";
import { Navbar } from "./navbar";
import { SidePanel } from "./side-panel";

/** The chat needs the LLM. Everything else works without it. */
const GamePanel = IS_LLM_ENABLED ? SidePanel : AnalysisPanel;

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
          <GamePanel
            analysis={
              <>
                <RatingError />
                <RetryPanel />
                {/* Each part shows nothing before the first move. */}
                <div className="flex flex-col gap-1 border-border border-b px-4 py-2 text-sm empty:hidden">
                  <SideHeader />
                  <AccuracySummary />
                  <EloSummary />
                  <RetryMistakes />
                  <RatingSummary />
                </div>
                <GameGraph />
                <TopMoves />
                {/* On phones this doesn't fit, so then the tab scrolls. */}
                <div className="flex min-h-80 flex-1 flex-col">
                  <MoveHistory />
                  <OpeningTree />
                </div>
              </>
            }
          />
        </div>
      </main>
    </div>
  );
}
