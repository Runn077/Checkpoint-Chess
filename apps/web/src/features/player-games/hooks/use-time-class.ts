import type { TimeClass } from "@checkpoint-chess/chesscom/player-games";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { olderGamesOf } from "../load-months";
import { replaceParam } from "../replace-param";
import type { FoundState } from "../store";
import { pickableTimeClasses } from "../time-class";

const TIME_PARAM = "time";

/**
 * The chosen time class. It is in the address like the day range, but always
 * once chosen, because the default depends on what the player plays most.
 */
export function useTimeClass(state: FoundState) {
  const text = useSearchParams().get(TIME_PARAM);
  const { games } = state.found;
  const hasAllGames = olderGamesOf(state) === "loaded";
  const options = useMemo(
    () => pickableTimeClasses(games, text, hasAllGames),
    [games, text, hasAllGames],
  );

  return {
    options,
    timeClass:
      options.find((timeClass) => timeClass === text) ?? state.usualTimeClass,
    setTimeClass: (timeClass: TimeClass) => replaceParam(TIME_PARAM, timeClass),
  };
}
