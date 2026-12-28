import Link from "next/link";
import { PlayerSearch } from "@/features/player-games";
import { BOARD_PATH } from "./paths";

type NavbarProps = {
  /** The player that the page is about, if it is about one. */
  username?: string;
};

/** The top of every page: the way back to the board, and the player search. */
export function Navbar({ username }: NavbarProps) {
  return (
    // The usual gray and olive are too faint on the brown, so they are lighter here.
    <header className="flex items-center justify-between gap-4 border-border border-b bg-navbar px-4 py-1 [--input:var(--navbar-muted-foreground)] [--muted-foreground:var(--navbar-muted-foreground)] [--ring:var(--heading)]">
      {/* Next.js: Link changes the page without a reload, which keeps the game. */}
      <Link
        href={BOARD_PATH}
        title="Go to the board"
        className="inline-flex min-h-9 shrink-0 items-center rounded-md font-semibold text-heading text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
      >
        Checkpoint
      </Link>
      <div className="w-full max-w-80">
        <PlayerSearch username={username} />
      </div>
    </header>
  );
}
