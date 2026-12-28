import type { Metadata } from "next";
import { OpeningOverview } from "@/features/opening-catalog";
import { Navbar } from "@/lib/navbar";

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
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl p-4">
        <OpeningOverview slug={opening} />
      </main>
    </>
  );
}
