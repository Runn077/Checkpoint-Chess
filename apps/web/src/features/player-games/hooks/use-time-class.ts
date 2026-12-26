import type {
  PlayerGame,
  TimeClass,
} from "@checkpoint-chess/chesscom/player-games";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { replaceParam } from "../replace-param";
import { chooseTimeClass, playedTimeClasses } from "../time-class";

const TIME_PARAM = "time";

/**
 * The chosen time class. It is in the address like the day range, but always
 * once chosen, because the default changes with what the player plays most.
 */
export function useTimeClass(games: PlayerGame[]) {
  const text = useSearchParams().get(TIME_PARAM);
  const played = useMemo(() => playedTimeClasses(games), [games]);

  return {
    played,
    timeClass: chooseTimeClass(played, text),
    setTimeClass: (timeClass: TimeClass) => replaceParam(TIME_PARAM, timeClass),
  };
}
