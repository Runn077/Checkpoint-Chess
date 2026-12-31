import type { Metadata } from "next";
import { OpeningOverview } from "@/features/opening-catalog";
import { Navbar } from "@/lib/navbar";
import { SourceLine } from "@/lib/source-line";

export const metadata: Metadata = {
  title: "Opening variations · Checkpoint Chess",
  description: "The variations of a chess opening, most played first.",
};

// Next.js: one file serves every opening, like /openings/:opening in Express.
export default async function OpeningPage({
  params,
}: PageProps<"/openings/[opening]">) {
  const { opening } = await params;
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="mx-auto w-full flex-1 max-w-4xl p-4">
        <OpeningOverview slug={opening} />
      </main>
      <footer className="px-4 pb-4">
        <SourceLine />
      </footer>
    </div>
  );
}
