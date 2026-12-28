// Next.js: this file runs in the browser because it loads the openings.
"use client";

import { openingSlug } from "@checkpoint-chess/chess-core";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { OpeningsError } from "@/features/openings";
import { useOpenings } from "../hooks/use-openings";
import { OPENINGS_PATH } from "../paths";
import { OpeningDetails } from "./opening-details";

type OpeningOverviewProps = {
  /** The opening's name in the address, such as "italian-game". */
  slug: string;
};

/** One opening with its variations. */
export function OpeningOverview({ slug }: OpeningOverviewProps) {
  const { openings, retry } = useOpenings();
  const opening = openings?.ok
    ? openings.value.find(({ name }) => openingSlug(name) === slug)
    : null;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={OPENINGS_PATH}
        className="inline-flex min-h-8 items-center gap-2 self-start rounded-md text-muted-foreground text-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
      >
        <ArrowLeft className="size-4" />
        All openings
      </Link>
      {!openings && (
        <p role="status" className="text-muted-foreground text-sm">
          Loading openings
        </p>
      )}
      {openings && !openings.ok && <OpeningsError onRetry={retry} />}
      {opening && <OpeningDetails opening={opening} />}
      {opening === undefined && (
        <p>There is no opening here. Look for it in all openings.</p>
      )}
    </div>
  );
}
