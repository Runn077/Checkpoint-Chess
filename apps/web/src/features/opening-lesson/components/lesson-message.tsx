import type { ReactNode } from "react";
import { BackLink, OPENINGS_PATH } from "@/features/opening-catalog";

/** What the page says while there is no lesson to show. */
export function LessonMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 p-4">
      <BackLink href={OPENINGS_PATH}>All openings</BackLink>
      {children}
    </div>
  );
}
