import { GameGraph } from "@/features/game-graph";
import { MoveHistory } from "@/features/history";
import { OpeningTree } from "@/features/opening-tree";
import { CurrentOpening } from "@/features/openings";
import { RatingError } from "@/features/ratings";
import { TopMoves } from "@/features/top-moves";
import { GameSummary } from "./game-summary";
import type { PanelTab } from "./panel-tabs";
import { TABS } from "./side-panel-store";
import { TabArea } from "./tab-area";

/** The side panel's tabs about the game. Each answers one question. */
export const GAME_TABS: PanelTab[] = [
  {
    // How did each side play?
    id: TABS.summary,
    label: "Summary",
    content: (
      <TabArea>
        <RatingError />
        <GameSummary />
      </TabArea>
    ),
  },
  {
    // What happened, and what was better?
    id: TABS.moves,
    label: "Moves",
    content: (
      <TabArea>
        <RatingError />
        <GameGraph />
        <TopMoves />
        {/* On phones this doesn't fit, so then the tab scrolls. */}
        <div className="flex min-h-40 flex-1 flex-col">
          <MoveHistory />
        </div>
      </TabArea>
    ),
  },
  {
    // What do people play here?
    id: TABS.openings,
    label: "Openings",
    content: (
      <TabArea>
        <CurrentOpening />
        <OpeningTree />
      </TabArea>
    ),
  },
];
