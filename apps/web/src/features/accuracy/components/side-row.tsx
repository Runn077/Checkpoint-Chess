import type { ReactNode } from "react";

type SideRowProps = {
  /** What the row is about. */
  heading: ReactNode;
  /** One cell for each side, White first, or one that spans both. */
  children: ReactNode;
};

/** A row of the summary. All rows share these columns, so the sides line up. */
export function SideRow({ heading, children }: SideRowProps) {
  return (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-4">
      {heading}
      {children}
    </div>
  );
}
