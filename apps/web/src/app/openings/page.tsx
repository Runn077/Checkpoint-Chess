import type { Metadata } from "next";
import { OpeningCatalog } from "@/features/opening-catalog";
import { Navbar } from "@/lib/navbar";
import { SourceLine } from "@/lib/source-line";

export const metadata: Metadata = {
  title: "Openings · Checkpoint Chess",
  description: "The most played chess openings and their variations.",
};

export default function OpeningsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="mx-auto w-full flex-1 max-w-4xl p-4">
        <OpeningCatalog />
      </main>
      <footer className="px-4 pb-4">
        <SourceLine />
      </footer>
    </div>
  );
}
