import type { EndingCount } from "../endings";
import { countWords, ENDING_WORDS } from "../game-words";

type EndingCardProps = {
  label: string;
  endings: EndingCount[];
  /** Whether games are still to come, which makes the counts unknown. */
  isLoading: boolean;
  /** Whether the counts leave out games that couldn't be loaded. */
  isPartial: boolean;
};

/** How the games with one outcome ended. */
export function EndingCard({
  label,
  endings,
  isLoading,
  isPartial,
}: EndingCardProps) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-4 text-card-foreground text-sm">
      <h3 className="font-medium text-muted-foreground">{label}</h3>
      <dl className="flex flex-col gap-1">
        {endings.map(({ ending, count }) => (
          <div key={ending} className="flex justify-between gap-2">
            <dt>{ENDING_WORDS[ending]}</dt>
            <dd
              className={`tabular-nums ${isPartial || isLoading || count === 0 ? "text-muted-foreground" : ""}`}
            >
              {isLoading ? "–" : countWords(count)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
