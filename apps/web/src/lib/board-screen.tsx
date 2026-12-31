import { IS_LLM_ENABLED } from "@checkpoint-chess/ai/llm-switch";
import { BestMoveButton } from "@/features/best-move";
import { FlipBoardButton, NewGameButton, SidePicker } from "@/features/board";
import {
  AutoPlayStatus,
  EngineControls,
  StrengthPicker,
  StylePicker,
} from "@/features/engine";
import { GameEvaluationBar, GameEvaluationError } from "@/features/evaluation";
import { OpeningName } from "@/features/openings";
import { OptionsMenu } from "@/features/options";
import { BOARD_SEARCH_ID } from "./board-search";
import { GameBoard } from "./game-board";
import { GamePanel } from "./game-panel";
import { ImportGame } from "./import-game";
import { Navbar } from "./navbar";
import { SidePanel } from "./side-panel";
import { SourceLine } from "./source-line";

/** The chat needs the LLM. Everything else works without it. */
const Panel = IS_LLM_ENABLED ? SidePanel : GamePanel;

/** The board with its controls, and the side panel. */
export function BoardScreen() {
  return (
    <div className="flex h-dvh flex-col">
      <Navbar searchId={BOARD_SEARCH_ID} />
      <h1 className="sr-only">Checkpoint Chess</h1>
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="max-h-3/5 w-full p-4 lg:max-h-none lg:w-auto lg:min-w-0 lg:flex-1">
          <GameBoard
            sideBar={<GameEvaluationBar />}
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
                  <SourceLine />
                </OptionsMenu>
              </>
            }
            gameInfo={
              <>
                <GameEvaluationError />
                <OpeningName />
              </>
            }
            status={<AutoPlayStatus />}
          />
        </div>
        <div className="min-h-0 flex-1 border-border border-t lg:w-100 lg:flex-none lg:border-t-0 lg:border-l 2xl:w-120">
          <Panel />
        </div>
      </main>
    </div>
  );
}
