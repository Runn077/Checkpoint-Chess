import type { FinishedGame } from "@checkpoint-chess/chess-core";
import { BookOpen, ClipboardPaste, Search } from "lucide-react";
import { ImportGamePopover } from "@/features/import-game";
import { OPENINGS_PATH } from "@/features/opening-catalog";
import { StartBox } from "./start-box";

type WelcomeProps = {
  /** Called when the person wants to look up their games. */
  onFindGames: () => void;
  /** Called with a pasted game whose moves are all legal. */
  onImport: (game: FinishedGame) => void;
};

/** Says what the app is for and offers ways to start, before there is a game. */
export function Welcome({ onFindGames, onImport }: WelcomeProps) {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="flex flex-col gap-4 p-4"
    >
      <div className="flex flex-col gap-2">
        <h2
          id="welcome-heading"
          className="text-balance font-semibold text-heading text-xl"
        >
          Find out where your games went wrong
        </h2>
        <p className="text-balance text-muted-foreground text-sm">
          Free chess analysis and opening practice. No account needed.
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        <li>
          <StartBox
            icon={Search}
            label="Find your games"
            hint="Enter your Chess.com username"
            onClick={onFindGames}
          />
        </li>
        <li>
          <ImportGamePopover side="bottom" onImport={onImport}>
            <StartBox
              icon={ClipboardPaste}
              label="Paste a game"
              hint="Any game in PGN format"
            />
          </ImportGamePopover>
        </li>
        <li>
          <StartBox
            icon={BookOpen}
            label="Learn an opening"
            hint="Main lines and common mistakes"
            href={OPENINGS_PATH}
          />
        </li>
      </ul>
      <p className="text-muted-foreground text-sm">
        Or just make a move on the board.
      </p>
    </section>
  );
}
