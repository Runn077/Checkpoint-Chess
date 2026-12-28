import Link from "next/link";
import { OPENINGS_PATH } from "@/features/opening-catalog";
import { PlayerSearch } from "@/features/player-games";
import { BOARD_PATH } from "./paths";

type NavbarProps = {
  /** The player that the page is about, if it is about one. */
  username?: string;
};

const LINK_CLASSES =
  "inline-flex min-h-9 shrink-0 items-center rounded-md text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11";

/** The top of every page: the links to the other pages, and the player search. */
export function Navbar({ username }: NavbarProps) {
  return (
    // The usual gray and olive are too faint on the brown, so they are lighter here.
    <header className="flex items-center justify-between gap-4 border-border border-b bg-navbar px-4 py-1 [--input:var(--navbar-muted-foreground)] [--muted-foreground:var(--navbar-muted-foreground)] [--ring:var(--heading)]">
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
      <div className="w-full max-w-80">
        <PlayerSearch username={username} />
      </div>
    </header>
  );
}
