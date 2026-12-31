import { OpeningTree } from "@/features/opening-tree";
import { CurrentOpening } from "@/features/openings";
import { RatingError } from "@/features/ratings";
import { GameSummary } from "./game-summary";
import { MovesTab } from "./moves-tab";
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
    content: <MovesTab />,
  },
  {
    // What do people play here?
    id: TABS.popularMoves,
    label: "Popular moves",
    content: (
      <TabArea>
        <CurrentOpening />
        <OpeningTree />
      </TabArea>
    ),
  },
];
