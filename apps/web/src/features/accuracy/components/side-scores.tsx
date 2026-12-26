type SideScoresProps = {
  title: string;
  /** Explains the numbers in a tooltip. */
  description: string;
  /** Null shows a dash. */
  white: string | null;
  black: string | null;
  /** Whether they cover every move so far. Otherwise they are dimmed. */
  isFinal: boolean;
  /** A short remark at the end of the line. */
  note?: string | null;
};

/** One line with a number for each side. */
export function SideScores({
  title,
  description,
  white,
  black,
  isFinal,
  note = null,
}: SideScoresProps) {
  return (
    <section
      aria-label={title}
      title={description}
      className="flex flex-wrap items-center gap-x-4 border-border border-b px-4 py-2 text-sm"
    >
      <h2 className="font-medium">{title}</h2>
      <dl className="flex gap-4">
        <SideScore side="White" score={white} isFinal={isFinal} />
        <SideScore side="Black" score={black} isFinal={isFinal} />
      </dl>
      {note && <p className="ml-auto text-muted-foreground">{note}</p>}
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
    <div className="flex gap-1">
      <dt className="text-muted-foreground">{side}</dt>
      <dd
        className={`font-medium tabular-nums ${isFinal ? "" : "text-muted-foreground"}`}
      >
        {score ?? "–"}
      </dd>
    </div>
  );
}
