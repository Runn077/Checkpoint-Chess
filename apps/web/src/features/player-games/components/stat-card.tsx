type StatCardProps = {
  label: string;
  /** Null when there is nothing reliable to show. */
  value: string | null;
  details: string[];
};

/** One number about the player, with what it is made of. Goes inside a dl. */
export function StatCard({ label, value, details }: StatCardProps) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border bg-card p-4 text-card-foreground">
      <dt className="font-medium text-muted-foreground text-sm">{label}</dt>
      <dd className="font-semibold text-2xl">{value ?? "–"}</dd>
      <dd className="flex flex-wrap gap-x-2 text-muted-foreground text-sm">
        {details.map((detail) => (
          <span key={detail} className="whitespace-nowrap">
            {detail}
          </span>
        ))}
      </dd>
    </div>
  );
}
