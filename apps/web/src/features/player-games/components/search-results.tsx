import { Button } from "@checkpoint-chess/ui/components/button";
import type { ComponentProps } from "react";
import { PROBLEM_WORDS } from "../game-words";
import type { PlayerSearchState } from "../hooks/use-player-search";
import { GameList } from "./game-list";

type SearchResultsProps = {
  state: PlayerSearchState;
  onOpen: ComponentProps<typeof GameList>["onOpen"];
  onRetry: () => void;
};

/** What a search found, or why it found nothing. */
export function SearchResults({ state, onOpen, onRetry }: SearchResultsProps) {
  if (state.status === "loading") {
    return (
      <p role="status" className="text-muted-foreground text-sm">
        Loading games
      </p>
    );
  }
  if (state.status === "found") {
    return (
      <GameList username={state.username} found={state.found} onOpen={onOpen} />
    );
  }

  // Asking again about the same wrong name can't help.
  const canRetry =
    state.problem === "failed" || state.problem === "rate-limited";
  return (
    <div role="alert" className="flex flex-col items-start gap-2 text-sm">
      <p className="text-destructive">{PROBLEM_WORDS[state.problem]}</p>
      {canRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
