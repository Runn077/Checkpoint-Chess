// Next.js: this file runs in the browser because it shows what the loader finds.
"use client";

import { OPENINGS_PATH } from "../paths";
import { BackLink } from "./back-link";
import { OpeningDetails } from "./opening-details";
import { OpeningLoader } from "./opening-loader";

type OpeningOverviewProps = {
  /** The opening's name in the address, such as "italian-game". */
  slug: string;
};

/** One opening with its variations. */
export function OpeningOverview({ slug }: OpeningOverviewProps) {
  return (
    <div className="flex flex-col gap-4">
      <BackLink href={OPENINGS_PATH}>All openings</BackLink>
      <OpeningLoader slug={slug}>
        {(opening) => <OpeningDetails opening={opening} />}
      </OpeningLoader>
    </div>
  );
}
