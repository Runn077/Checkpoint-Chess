import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { Button } from "@checkpoint-chess/ui/components/button";
import {
  dayWords,
  OUTCOME_WORDS,
  SIDE_WORDS,
  timeControlWords,
} from "../game-words";

type GameRowProps = {
  game: PlayerGame;
  onSelect: () => void;
};

/** One game in the list, which opens when selected. */
export function GameRow({ game, onSelect }: GameRowProps) {
  const { opponent, outcome, side, timeControl, endedAt } = game;
  const details = [
    SIDE_WORDS[side],
    timeControlWords(timeControl),
    dayWords(endedAt),
  ];
  return (
    <Button
      variant="ghost"
      size="compact"
      onClick={onSelect}
      className="w-full flex-col items-stretch py-2 text-left"
    >
      <span className="flex gap-2">
        <span className="min-w-0 flex-1 truncate">{opponent}</span>
        <span>{OUTCOME_WORDS[outcome]}</span>
      </span>
      <span className="font-normal text-muted-foreground">
        {details.join(" · ")}
      </span>
    </Button>
  );
}
