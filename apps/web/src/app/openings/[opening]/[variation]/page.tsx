import type { Metadata } from "next";
import { VariationLesson } from "@/features/opening-lesson";
import { Navbar } from "@/lib/navbar";

export const metadata: Metadata = {
  title: "Main line · Checkpoint Chess",
  description: "Play through the main line of an opening's variation.",
};

// Next.js: folders in brackets nest, like /openings/:opening/:variation in Express.
export default async function VariationPage({
  params,
}: PageProps<"/openings/[opening]/[variation]">) {
  const { opening, variation } = await params;
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl p-4">
        <VariationLesson openingSlug={opening} variationSlug={variation} />
      </main>
    </>
  );
}
