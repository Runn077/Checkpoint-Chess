import type { Metadata } from "next";
import { OpeningCatalog } from "@/features/opening-catalog";
import { Navbar } from "@/lib/navbar";

export const metadata: Metadata = {
  title: "Openings · Checkpoint Chess",
  description: "The most played chess openings and their variations.",
};

export default function OpeningsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl p-4">
        <OpeningCatalog />
      </main>
    </>
  );
}
