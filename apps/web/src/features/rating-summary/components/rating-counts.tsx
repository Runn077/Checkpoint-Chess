import type { PlayedMove } from "@checkpoint-chess/chess-core";
import { useMemo } from "react";
import { SideRow, useAnalyzedGame } from "@/features/accuracy";
import { ratingLook, useMoveRatings } from "@/features/ratings";
import { countRatings } from "../count-ratings";

/** A line for each rating with both sides' counts, under the names in SideHeader. */
export function RatingCounts({ moves }: { moves: PlayedMove[] }) {
  const ratings = useMoveRatings(moves);
  const game = useAnalyzedGame();
  const counts = useMemo(() => countRatings(moves, ratings), [moves, ratings]);
  // The ratings also wait for the openings list, which the analysis doesn't.
  const isFinal = game?.status === "complete" && !ratings.includes("analyzing");

  return (
    <ul>
      {counts.map(({ rating, white, black }) => {
        const { name, description, color } = ratingLook(rating);
        return (
          <li key={rating} title={description}>
            <SideRow heading={<p className={color}>{name}</p>}>
              <SideCount side="White" count={white} isFinal={isFinal} />
              <SideCount side="Black" count={black} isFinal={isFinal} />
            </SideRow>
          </li>
        );
      })}
    </ul>
  );
}

type SideCountProps = {
  side: string;
  count: number;
  /** Whether every move is rated. Otherwise the count is dimmed. */
  isFinal: boolean;
};

function SideCount({ side, count, isFinal }: SideCountProps) {
  const isDimmed = !isFinal || count === 0;
  return (
    <p
      className={`font-medium tabular-nums ${isDimmed ? "text-muted-foreground" : ""}`}
    >
      <span className="sr-only">{side} </span>
      {count}
    </p>
  );
}
