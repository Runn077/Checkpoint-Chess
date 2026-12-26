import { SideRow } from "./side-row";

type SideScoresProps = {
  title: string;
  /** Explains the numbers in a tooltip. */
  description: string;
  /** Null shows a dash. */
  white: string | null;
  black: string | null;
  /** Whether they cover every move so far. Otherwise they are dimmed. */
  isFinal: boolean;
  /** Why there are no numbers. Shows in their place. */
  note?: string | null;
};

/** One line with a number for each side, under the names in SideHeader. */
export function SideScores({
  title,
  description,
  white,
  black,
  isFinal,
  note = null,
}: SideScoresProps) {
  return (
    <section aria-label={title} title={description}>
      <SideRow heading={<h2 className="font-medium">{title}</h2>}>
        {note ? (
          <p className="col-span-2 text-muted-foreground">{note}</p>
        ) : (
          <>
            <SideScore side="White" score={white} isFinal={isFinal} />
            <SideScore side="Black" score={black} isFinal={isFinal} />
          </>
        )}
      </SideRow>
    </section>
  );
}

type SideScoreProps = {
  side: string;
  score: string | null;
  isFinal: boolean;
};

function SideScore({ side, score, isFinal }: SideScoreProps) {
  return (
    <p
      className={`font-medium tabular-nums ${isFinal ? "" : "text-muted-foreground"}`}
    >
      <span className="sr-only">{side} </span>
      {score ?? "–"}
    </p>
  );
}
