import type { Metadata } from "next";
import { VariationLesson } from "@/features/opening-lesson";
import { Navbar } from "@/lib/navbar";

export const metadata: Metadata = {
  title: "Opening lesson · Checkpoint Chess",
  description: "Play an opening's main line and punish its common mistakes.",
};

// Next.js: folders in brackets nest, like /openings/:opening/:variation in Express.
export default async function VariationPage({
  params,
}: PageProps<"/openings/[opening]/[variation]">) {
  const { opening, variation } = await params;
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Navbar />
      <main className="min-h-0 flex-1">
        <VariationLesson openingSlug={opening} variationSlug={variation} />
      </main>
    </div>
  );
}
