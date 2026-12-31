import Link from "next/link";
import { OPENINGS_PATH } from "@/features/opening-catalog";
import { PlayerSearch } from "@/features/player-games";
import { GithubIcon } from "./github-icon";
import { BOARD_PATH, SOURCE_URL } from "./paths";

type NavbarProps = {
  /** The player that the page is about, if it is about one. */
  username?: string;
  /** The id of the search field, for a page that needs to find it. */
  searchId?: string;
};

const SOURCE_LABEL = "Source code on GitHub";

const LINK_CLASSES =
  "inline-flex min-h-9 shrink-0 items-center rounded-md text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11";

/** The top of every page: links to the other pages, player search and source. */
export function Navbar({ username, searchId }: NavbarProps) {
  return (
    // The usual gray and olive are too faint on the brown, so they are lighter here.
    <header className="flex items-center justify-between gap-2 sm:gap-4 border-border border-b bg-navbar px-4 py-1 [--input:var(--navbar-muted-foreground)] [--muted-foreground:var(--navbar-muted-foreground)] [--ring:var(--heading)]">
      <nav aria-label="Pages" className="flex items-center gap-4">
        {/* Next.js: Link changes the page without a reload, which keeps the game. */}
        <Link
          href={BOARD_PATH}
          title="Go to the board"
          className={`${LINK_CLASSES} font-semibold text-heading`}
        >
          Checkpoint
        </Link>
        <Link
          href={OPENINGS_PATH}
          className={`${LINK_CLASSES} font-medium underline-offset-4 hover:underline`}
        >
          Openings
        </Link>
      </nav>
      <div className="flex min-w-0 flex-1 items-center justify-end">
        <div className="w-full max-w-80">
          <PlayerSearch username={username} inputId={searchId} />
        </div>
        {/* A new tab keeps the open game. The margin lines up the icon, not its
            larger click area, with the edge of the page. */}
        <a
          href={SOURCE_URL}
          target="_blank"
          rel="noreferrer"
          aria-label={SOURCE_LABEL}
          title={SOURCE_LABEL}
          className={`${LINK_CLASSES} -mr-2 min-w-9 justify-center hover:text-heading pointer-coarse:-mr-3 pointer-coarse:min-w-11`}
        >
          <GithubIcon className="size-5" />
        </a>
      </div>
    </header>
  );
}
