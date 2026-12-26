type StatCardProps = {
  label: string;
  /** Null when there is nothing reliable to show. */
  value: string | null;
  details: string[];
  /** Whether the value leaves out games that couldn't be loaded. */
  isPartial?: boolean;
};

/** One number about the player, with what it is made of. Goes inside a dl. */
export function StatCard({
  label,
  value,
  details,
  isPartial = false,
}: StatCardProps) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border bg-card p-4 text-card-foreground">
      <dt className="font-medium text-muted-foreground text-sm">{label}</dt>
      <dd
        className={`font-semibold text-2xl ${isPartial ? "text-muted-foreground" : ""}`}
      >
        {value ?? "–"}
      </dd>
      {/* In a narrow column the details can take two lines. Keeping room for
          both leaves the list below in place when they load. */}
      <dd className="flex flex-wrap content-start gap-x-2 text-muted-foreground text-sm sm:min-h-10">
        {details.map((detail) => (
          <span key={detail} className="whitespace-nowrap">
            {detail}
          </span>
        ))}
      </dd>
    </div>
  );
}
